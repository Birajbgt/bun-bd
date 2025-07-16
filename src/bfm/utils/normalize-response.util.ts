import { Injectable } from '@nestjs/common';
import { BfmRequestInput } from '@/bfm/bfm.schema';
import {
    GroupedItineraryResponseDto,
    PassengerInfoDto,
    ScheduleDto,
    SortedItineraryDto,
} from '@/bfm/dtos/bfm.dto';

@Injectable()
export class NormalizeResponse {
    static getLegDescriptionFromInput(input: BfmRequestInput): {
        DepartureDate: string;
        DepartureLocation: string;
        ArrivalLocation: string;
    } {
        if (!input.segments || input.segments.length === 0) {
            return {
                DepartureDate: '',
                DepartureLocation: '',
                ArrivalLocation: '',
            };
        }
        const firstSegment = input.segments[0];
        return {
            DepartureDate: firstSegment.departureDate,
            DepartureLocation: firstSegment.origin,
            ArrivalLocation: firstSegment.destination,
        };
    }
    static getSortedItineraries(sabreData: any): SortedItineraryDto[] {
        const itineraries: SortedItineraryDto[] = [];
        const groups = sabreData?.itineraryGroups || [];
        const legDescs = sabreData?.legDescs || [];

        const legMap = legDescs.reduce((map: Record<string, any>, desc: any) => {
            if (desc?.id) {
                map[desc.id] = desc;
            }
            return map;
        }, {});

        const scheduleDescs = sabreData?.scheduleDescs || [];
        const scheduleMap = scheduleDescs.reduce((map: Record<string, any>, desc: any) => {
            if (desc?.id) {
                map[desc.id] = desc;
            }
            return map;
        }, {});

        for (const group of groups) {
            const itinerariesInGroup = group.itineraries || [];

            for (const itinerary of itinerariesInGroup) {
                const schedules: ScheduleDto[] = [];
                const passengerInfos: PassengerInfoDto[] = [];
                const ticketdate = itinerary?.pricingInformation?.[0]?.fare?.lastTicketDate || 'N/A';

                if (itinerary?.legs) {
                    for (let legIndex = 0; legIndex < itinerary.legs.length; legIndex++) {
                        const legRef = itinerary.legs[legIndex];
                        const leg = legMap[legRef?.ref];
                        if (!leg) continue;

                        const groupLegDesc = group?.groupDescription?.legDescriptions?.[legIndex];
                        const baseDepartureDate = groupLegDesc?.departureDate;

                        if (!baseDepartureDate) continue;

                        let previousArrivalDate = baseDepartureDate;

                        if (leg?.schedules) {
                            for (const sRef of leg.schedules) {
                                const sched = scheduleMap[sRef?.ref];
                                if (!sched) continue;

                                const currentDepartureDate = previousArrivalDate;
                                let arrivalDate = currentDepartureDate;

                                if (sched?.arrival?.dateAdjustment && sched.arrival.dateAdjustment > 0) {
                                    const depDateObj = new Date(currentDepartureDate);
                                    depDateObj.setDate(depDateObj.getDate() + sched.arrival.dateAdjustment);
                                    arrivalDate = depDateObj.toISOString().split('T')[0];
                                }

                                previousArrivalDate = arrivalDate;

                                schedules.push({
                                    ref: sched.id || '',
                                    operating_code: sched.carrier?.operating || '',
                                    marketing_code: sched.carrier?.marketing || '',
                                    flight_number: parseInt(sched.carrier?.operatingFlightNumber || '0', 10),
                                    departure_airport: sched.departure?.airport || '',
                                    departure_city: sched.departure?.city || '',
                                    departure_country: sched.departure?.country || '',
                                    departure_date: currentDepartureDate,
                                    arrival_date: arrivalDate,
                                    departure_time: sched.departure?.time || '',
                                    departure_terminal: sched.departure?.terminal || '',
                                    arrival_airport: sched.arrival?.airport || '',
                                    arrival_city: sched.arrival?.city || '',
                                    arrival_country: sched.arrival?.country || '',
                                    arrival_time: sched.arrival?.time || '',
                                    arrival_terminal: sched.arrival?.terminal || '',
                                    elapsed_time: sched.elapsedTime || 0,
                                    total_miles: sched.totalMilesFlown || 0,
                                    date_adjustment: sched.arrival?.dateAdjustment || 0,
                                });
                            }
                        }
                    }
                }

                if (itinerary.passengerDetails) {
                    for (const pax of itinerary.passengerDetails) {
                        passengerInfos.push({
                            passenger_type: pax.passengerType || 'ADT',
                            passenger_number: pax.passengerNumber || 1,
                            cabin_code: pax.cabinCode || 'Y',
                            seatsAvailable: pax.seatsAvailable || 9,
                            booking_code: pax.bookingCode || '',
                            meal_code: pax.mealCode || '',
                            nonrefundable: pax.nonrefundable || 'N',
                            currency: pax.currency || 'USD',
                            fare_basis_code: pax.fareBasisCode || '',
                            base_fare: pax.baseFare || 0,
                            tax_fare: pax.taxFare || 0,
                            total_fare: pax.totalFare || 0,
                            baggage_info: pax.baggageInfo || [],
                        });
                    }
                }

                if (schedules.length > 0) {
                    const departureTime = schedules[0]?.departure_time || '';
                    const arrivalTime = schedules[schedules.length - 1]?.arrival_time || '';

                    itineraries.push({
                        gds: 'Sabre',
                        origin_code: schedules[0].departure_airport || '',
                        destination_code: itinerary.destinationLocation || '',
                        departure_date: schedules[0].departure_date || '',
                        arrival_date: itinerary.arrivalDate || '',
                        ticketdate: ticketdate || '',
                        tickettime: itinerary.ticketTime || '',
                        departure_time: departureTime,
                        arrival_time: arrivalTime,
                        total_stop: schedules.length - 1,
                        flight_duration: itinerary.totalFlightDuration || 0,
                        layover_time: itinerary.totalLayoverTime || '0:00',
                        airline_code: schedules[0]?.operating_code || '',
                        airline_name: schedules[0]?.marketing_code || '',
                        airline_logo:
                            // eslint-disable-next-line no-constant-binary-expression
                            `https://pics.avs.io/200/200/${schedules[0]?.operating_code}@2x.png` ||
                            `https://pics.avs.io/200/200/${schedules[0]?.marketing_code}@2x.png`,
                        nonrefundable: itinerary.nonrefundable === 'Y',
                        total_seats:itinerary?.pricingInformation?.[0]?.fare?.passengerInfoList?.[0]?.passengerInfo?.fareComponents?.[0]?.segments?.[0]?.segment?.seatsAvailable || -1,
                        schedules,
                        passenger_infos: passengerInfos,
                        fare_details: {
                            currency: passengerInfos[0]?.currency || 'USD',
                            base_fare: passengerInfos.reduce((sum, p) => sum + p.base_fare, 0),
                            tax_fare: passengerInfos.reduce((sum, p) => sum + p.tax_fare, 0),
                            total_fare: passengerInfos.reduce((sum, p) => sum + p.total_fare, 0),
                        },
                        itinerary_leg_descs: schedules.map((s) => ({
                            departure_location: s.departure_airport,
                            departure_datetime: `${s.departure_date}T${s.departure_time}`,
                            arrival_location: s.arrival_airport,
                            arrival_datetime: `${s.arrival_date}T${s.arrival_time}`,
                        })),
                    });
                }
            }
        }

        return itineraries;
    }
    // static normalizeResponse(
    //     sabreResponse: any,
    //     input: BfmRequestInput
    // ): {
    //     // version: string;
    //     // messages: {};
    //     // statistics: any;
    //     // LegDescription: { DepartureDate: string; DepartureLocation: string; ArrivalLocation: string };
    //     // sortedItineraries: SortedItineraryDto | any[];
    //     GroupedItineraryResponseDto: GroupedItineraryResponseDto;
    // } {
    //     const data = sabreResponse || {};
    //
    //     // Extract leg description from the first itinerary if available
    //     let legDescription = {
    //         DepartureDate: '',
    //         DepartureLocation: '',
    //         ArrivalLocation: '',
    //     };
    //
    //     if (data.messages?.itineraryGroups?.[0]?.itineraries?.[0]?.legs?.[0]) {
    //         const firstLeg = data.messages.itineraryGroups[0].itineraries[0].legs[0];
    //         legDescription = {
    //             DepartureDate: firstLeg.departureDate || '',
    //             DepartureLocation: firstLeg.departureLocation || '',
    //             ArrivalLocation: firstLeg.arrivalLocation || '',
    //         };
    //     }
    //
    //     return {
    //         version: data.version || '',
    //         messages: data.messages || {},
    //         statistics: data.messages?.statistics?.itineraryCount || 0,
    //         LegDescription: this.getLegDescriptionFromInput(input),
    //         sortedItineraries: this.getSortedItineraries(data) || [],
    //     };

    // }
    static normalizeResponse(
        sabreResponse: any,
        input: BfmRequestInput
    ): GroupedItineraryResponseDto {
        const data = sabreResponse || {};
        let legDescription = {
            DepartureDate: '',
            DepartureLocation: '',
            ArrivalLocation: '',
        };

        if (data.messages?.itineraryGroups?.[0]?.itineraries?.[0]?.legs?.[0]) {
            const firstLeg = data.messages.itineraryGroups[0].itineraries[0].legs[0];
            legDescription = {
                DepartureDate: firstLeg.departureDate || '',
                DepartureLocation: firstLeg.departureLocation || '',
                ArrivalLocation: firstLeg.arrivalLocation || '',
            };
        }

        return {
            // version: data.version || '',
            // messages: data.messages || {},
            statistics: data.messages?.statistics?.itineraryCount || 0,
            LegDescription: this.getLegDescriptionFromInput(input),
            sortedItineraries: this.getSortedItineraries(data) || [],
        };
    }
}
