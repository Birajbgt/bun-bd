import { Inject, Injectable, Logger } from '@nestjs/common';
import { BfmFilterInput, BfmRequestInput } from '@/bfm/bfm.schema';
import { Airlines, BFMResponse, GroupedItineraryResponseDto } from '@/bfm/dtos/bfm.dto';
import { SabreAdapterService } from '@/adapters/sabre/bfm.adapter';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';
import * as crypto from 'crypto';
import { TokenUtil } from '@/common/utils/token.util';
import { TravelClass } from '@/common/enum/sabre.enum';
import { CacheUtil } from '@/common/utils/cache.utils';

@Injectable()
export class BmfService {
    private readonly logger = new Logger(BmfService.name);
    constructor(
        private readonly sabreAdapterService: SabreAdapterService,
        @Inject(CACHE_MANAGER)
        private readonly cacheManager: Cache,
        private readonly tokenUtil: TokenUtil,
        private readonly CacheUtil: CacheUtil
    ) {}

    async searchFlights(input: BfmRequestInput, token: any): Promise<BFMResponse> {
        try {
            const decodedToken = this.tokenUtil.decodeToken(token);

            const hashKey = this.generateHash(input);
            const cachedData = await this.cacheManager.get<GroupedItineraryResponseDto>(hashKey);
            let response: GroupedItineraryResponseDto;

            if (cachedData) {
                response = cachedData;
            } else {
                this.logger.debug(`Cache miss: ${hashKey}, calling Sabre...`);
                response = await this.sabreAdapterService.sabreBfm(input, decodedToken);

                const fares = response.sortedItineraries.map((i) => i.fareDetails?.totalFare ?? 0);
                response.minPrice = fares.length > 0 ? Math.min(...fares) : null;
                response.maxPrice = fares.length > 0 ? Math.max(...fares) : null;

                const airlineMap = new Map<string, Airlines>();
                for (const itin of response.sortedItineraries) {
                    if (!airlineMap.has(itin.airlineCode)) {
                        airlineMap.set(itin.airlineCode, {
                            code: itin.airlineCode,
                            name: itin.airlineName,
                            logo: itin.airlineLogo,
                        });
                    }
                }
                response.airlines = Array.from(airlineMap.values());

                await this.cacheManager.set(hashKey, response, 30 * 60 * 1000);
                await this.CacheUtil.registerBfmKey(hashKey);
            }

            const filteredData: GroupedItineraryResponseDto = {
                ...response,
                sortedItineraries: this.applyFilters(response, input.filter).sortedItineraries,
            };

            return { hashKey, data: filteredData };
        } catch (error) {
            this.logger.error('Error during flight search:', error);
            throw error;
        }
    }
    private sanitizeInput(input: BfmRequestInput) {
        const { segments, adult, children, infant, student, labour, countryCode } = input;
        return { segments, adult, children, infant, student, labour, countryCode };
    }

    private generateHash(input: BfmRequestInput): string {
        const sanitizedInput = this.sanitizeInput(input);
        const rawHash = crypto.createHash('sha256').update(JSON.stringify(sanitizedInput)).digest('base64url');
        return `bfm_${rawHash}`;
    }
    private getNumberOfStops(itinerary: any): number {
        if (!itinerary?.passengerInfos?.[0]?.segmentDetails?.length) {
            return 0;
        }
        const totalSegments = itinerary.passengerInfos[0].segmentDetails.length;
        return totalSegments - 1;
    }

    private applyFilters(
        response: GroupedItineraryResponseDto,
        filter?: BfmFilterInput | null
    ): GroupedItineraryResponseDto {
        if (!response?.sortedItineraries || !filter) return response;

        let filteredItineraries = [...response.sortedItineraries];

        if (filter.minPrice != null || filter.maxPrice != null) {
            filteredItineraries = filteredItineraries.filter((itinerary) => {
                const price = itinerary.fareDetails?.totalFare ?? 0;
                if (filter.minPrice != null && price < filter.minPrice) return false;
                if (filter.maxPrice != null && price > filter.maxPrice) return false;
                return true;
            });
        }

        if (filter.timeSlots?.length) {
            filteredItineraries = filteredItineraries.filter((itinerary) => {
                const departureTime = itinerary.departureTime;
                if (!departureTime) return false;

                const hour = new Date(departureTime).getHours();
                const slot = getTimeSlot(hour);
                return filter.timeSlots!.includes(slot);
            });
        }

        if (filter.airlines?.length) {
            filteredItineraries = filteredItineraries.filter((itinerary) =>
                filter.airlines!.includes(itinerary.airlineCode)
            );
        }

        if (filter.classes) {
            const classCode = (Object.entries(TravelClass).find(([_, value]) => value === filter.classes) || [])[0] as
                | keyof typeof TravelClass
                | undefined;

            if (classCode) {
                filteredItineraries = filteredItineraries.filter((itinerary) =>
                    itinerary.passengerInfos.every((pax) =>
                        pax.segmentDetails.every((seg) => seg.cabinCode === classCode)
                    )
                );
            }
        }

        if (filter.transit?.length) {
            filteredItineraries = filteredItineraries.filter((itinerary) => {
                const stops = this.getNumberOfStops(itinerary);

                let transitValue: string;

                if (stops === 0) transitValue = 'DIRECT';
                else if (stops === 1) transitValue = '1';
                else if (stops === 2) transitValue = '2';
                else transitValue = '2+'; // 3 or more stops

                return filter.transit!.includes(transitValue as any);
            });
        }

        const filtered = { ...response };
        filtered.sortedItineraries = filteredItineraries;

        if (filtered.sortedItineraries.length > 0) {
            const fares = filtered.sortedItineraries.map((i) => i.fareDetails?.totalFare ?? 0);
            filtered.minPrice = Math.min(...fares);
            filtered.maxPrice = Math.max(...fares);
        } else {
            filtered.minPrice = null;
            filtered.maxPrice = null;
        }

        return filtered;
    }
    async fareDetails(input: any) {
        try {
            const res = await this.sabreAdapterService.getFare(input);
            return {
                success: true,
                message: 'fare details from Sabre successfully',
                data: res,
            };
        } catch (error) {
            this.logger.error('Error deleting PNR:', error);
            throw error;
        }
    }
}

enum TimeSlot {
    MORNING = 'morning',
    AFTERNOON = 'afternoon',
    EVENING = 'evening',
    NIGHT = 'night',
}

const getTimeSlot = (hour: number): TimeSlot => {
    if (hour < 12) return TimeSlot.MORNING;
    if (hour < 17) return TimeSlot.AFTERNOON;
    if (hour < 21) return TimeSlot.EVENING;
    return TimeSlot.NIGHT;
};
