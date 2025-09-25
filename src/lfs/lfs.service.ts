import { Inject, Injectable, Logger } from '@nestjs/common';
import axios from 'axios';
import { FlightDetailsDto, RevalidateDto, RevalidateFlightId } from '@/lfs/lfs.schema';
import { SabreLfsAdapterService } from '@/adapters/sabre/lfs.adapter';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';
import { GroupedItineraryResponseDto, PassengerInfoDto, ScheduleDto, SortedItineraryDto } from '@/bfm/dtos/bfm.dto';

@Injectable()
export class LfsService {
    private readonly logger = new Logger(LfsService.name);

    constructor(
        private readonly sabreAdapterService: SabreLfsAdapterService,
        @Inject(CACHE_MANAGER)
        private readonly cacheManager: Cache
    ) {}

    async RevalidateFlights(input: RevalidateDto, token: any): Promise<GroupedItineraryResponseDto | null> {
        try {
            return await this.sabreAdapterService.sabreLfs(input, token);
        } catch (error) {
            if (axios.isAxiosError(error)) {
                this.logger.error('Axios error:', error.response?.data || error.message);
            } else {
                this.logger.error('Unexpected error:', error);
            }
            throw error;
        }
    }
    async RevalidateFlightId(input: RevalidateFlightId, token: any): Promise<GroupedItineraryResponseDto | null> {
        try {
            const { hashedKey, id, countryCode } = input;
            const cachedData = await this.cacheManager.get<any>(hashedKey);
            if (!cachedData) {
                this.logger.warn(`No cached data found for key: ${hashedKey}`);
                return null;
            }
            const filteredItinerary = cachedData?.sortedItineraries?.find(
                (itinerary: SortedItineraryDto) => itinerary.id === id
            );
            if (!filteredItinerary) {
                this.logger.error(`No itinerary found with ID: ${id}`);
            }
            const revalidateDto = this.buildRevalidateDto(filteredItinerary, countryCode);
            return await this.sabreAdapterService.sabreLfs(revalidateDto, token);
        } catch (error) {
            if (axios.isAxiosError(error)) {
                this.logger.error('Axios error:', error.response?.data || error.message);
            } else {
                this.logger.error('Unexpected error:', error);
            }
            return null;
        }
    }
    private buildRevalidateDto(itinerary: SortedItineraryDto, countryCode: string): RevalidateDto {
        const flatSchedules: ScheduleDto[] = itinerary.schedules.flat();

        const { passengerInfos } = itinerary;

        const query: FlightDetailsDto[] = flatSchedules.map((s: ScheduleDto) => ({
            departureDateTime: `${s.departureDate}T${s.departureTime}`,
            arrivalDateTime: `${s.arrivalDate}T${s.arrivalTime}`,
            originLocation: s.departureAirport,
            destinationLocation: s.arrivalAirport,
            operationAirline: s.operatingCode,
            marketingAirline: s.marketingCode,
            flightNumber: s.flightNumber.toString(),
        }));

        const adults = passengerInfos.filter((p: PassengerInfoDto) => p.passengerType === 'ADT').length;
        const children = passengerInfos.filter((p: PassengerInfoDto) => p.passengerType === 'CNN').length;
        const infants = passengerInfos.filter((p: PassengerInfoDto) => p.passengerType === 'INF').length;
        const labour = passengerInfos.filter((p: PassengerInfoDto) => p.passengerType === 'LBR').length;
        const student = passengerInfos.filter((p: PassengerInfoDto) => p.passengerType === 'STU').length;
        this.logger.log(
            `adults for ${JSON.stringify(adults)} children for ${JSON.stringify(children)} infants for ${JSON.stringify(infants)}`
        );

        const firstAdult = passengerInfos.find((p: PassengerInfoDto) => p.passengerType === 'ADT');
        const cabinCode = firstAdult?.cabinCode || '';
        const bookingCode = firstAdult?.bookingCode || '';

        return {
            query,
            adults,
            children,
            infants,
            labour,
            student,
            cabinCode,
            bookingCode,
            countryCode,
        };
    }
}
