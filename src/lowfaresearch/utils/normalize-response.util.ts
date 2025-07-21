// flight.service.ts
import { Injectable, Logger } from '@nestjs/common';
import {  RevalidateDto } from '@/lowfaresearch/lfs.schema';
import { RevalidateResponseDto } from '@/lowfaresearch/dtos/lfs_response.dto';
@Injectable()
export class FlightService {
    private readonly logger = new Logger(FlightService.name);

    private formatDate(d: string): string {
        return d.includes('T') ? d.split('T')[0] : d;
    }

    private adjustDate(base: string, adj: number): string {
        const date = new Date(base);
        date.setDate(date.getDate() + adj);
        return this.formatDate(date.toISOString());
    }

    private createMap(arr: any[], key = 'id'): Record<string, any> {
        return (
            arr?.reduce((acc, item) => {
                acc[item[key]] = item;
                return acc;
            }, {}) || {}
        );
    }

    async revalidate(sabreResponse: any, input: RevalidateDto): Promise<RevalidateResponseDto> {
        const segments = input.query;
        const firstSegment = segments[0];
        const data = sabreResponse;

        // Create mapping dictionaries
        const legMap = this.createMap(data?.legDescs);
        const schedMap = this.createMap(data?.scheduleDescs);
        const baggageMap = this.createMap(data?.baggageAllowanceDescs);

        // Process itineraries
        const sortedItineraries =
            data?.itineraryGroups?.flatMap((group: any) => {
                return group?.itineraries?.map((itinerary: any) => {
                    const fare = itinerary?.pricingInformation?.[0]?.fare;
                    const legs = group?.groupDescription?.legDescriptions || [];

                    const itinerary_leg_descs = legs.map((leg: any, idx: number) => {
                        const legDate = this.formatDate(leg?.departureDate || '');
                        const legRef = itinerary?.legs?.[idx]?.ref;
                        const schedRefs = legMap[legRef]?.schedules || [];
                        const scheds = schedRefs.map((s: any) => schedMap[s?.ref]);

                        const schedules = scheds.map((s: any) => ({
                            operating_code: s?.carrier?.operating || '',
                            marketing_code: s?.carrier?.marketing || '',
                            departure_airport: s?.departure?.airport,
                            arrival_airport: s?.arrival?.airport,
                            departure_date: legDate,
                            arrival_date: s?.arrival?.dateAdjustment
                                ? this.adjustDate(legDate, s.arrival.dateAdjustment)
                                : legDate,
                            // Add other schedule properties
                        }));

                        return {
                            departure_location: leg.departureLocation,
                            arrival_location: leg.arrivalLocation,
                            departure_date: legDate,
                            arrival_date: schedules[schedules.length - 1]?.arrival_date || legDate,
                            schedules,
                        };
                    });

                    return {
                        gds: 'Sabre',
                        origin_code: firstSegment.originLocation,
                        destination_code: segments[segments.length - 1].destinationLocation,
                        departure_date: this.formatDate(firstSegment.departureDateTime),
                        arrival_date: itinerary_leg_descs[itinerary_leg_descs.length - 1]?.arrival_date,
                        itinerary_leg_descs,
                        passenger_infos: fare?.passengerInfoList?.map((p: any) => ({
                            passenger_type: p?.passengerInfo?.passengerType,
                            base_fare: p?.passengerInfo?.passengerTotalFare?.equivalentAmount,
                            total_fare: p?.passengerInfo?.passengerTotalFare?.totalFare,
                        })),
                        fare_details: {
                            currency: fare?.totalFare?.currency,
                            total_fare: fare?.totalFare?.totalPrice,
                        },
                    };
                });
            }) || [];

        if (!sortedItineraries.length) {
            throw new Error('No flights found');
        }

        return { sortedItineraries };
    }
}
