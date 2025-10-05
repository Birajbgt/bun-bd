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
            const cachedData = await this.cacheManager.get<any>(input.hashedKey);
            if (!cachedData) {
                this.logger.warn(`No cached data found for key: ${input.hashedKey}`);
                return null;
            }
            const filteredItinerary = cachedData?.sortedItineraries?.find(
                (itinerary: SortedItineraryDto) => itinerary.id === input.id
            );
            if (!filteredItinerary) {
                this.logger.error(`No itinerary found with ID: ${input.id}`);
            }
            const revalidateDto = this.buildRevalidateDto(filteredItinerary, input);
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
    private buildRevalidateDto(itinerary: SortedItineraryDto, input: RevalidateFlightId): RevalidateDto {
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

        const adults = input.adults;
        const children = input.children;
        const infants = input.infants;
        const labour = input.labour;
        const student = input.student;
        this.logger.log(
            `adults for ${JSON.stringify(adults)} children for ${JSON.stringify(children)} infants for ${JSON.stringify(infants)}`
        );

        const firstAdult = passengerInfos.find((p: PassengerInfoDto) => p.passengerType === 'ADT');
        const cabinCode = firstAdult?.cabinCode || '';
        const bookingCode = firstAdult?.bookingCode || '';
        const countryCode = input.countryCode;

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
