import { Injectable } from '@nestjs/common';
import { BfmRequestInput } from '@/bfm/bfm.schema';
import { GroupedItineraryResponseDto, PassengerInfoDto, ScheduleDto, SortedItineraryDto } from '@/bfm/dtos/bfm.dto';
import {
    BaggageAllowanceDescDto,
    baggageInformationDto,
    groupedItineraryResponseDto,
    segmentDTO,
} from '@/bfm/dtos/sabre-bfm.dto';
import { formatDescriptionToKgOnly, formatIfPieceCount } from '@/common/utils/baggage.util';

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
    static getSortedItineraries(sabreData: groupedItineraryResponseDto): SortedItineraryDto[] {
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
                const ticketDate = itinerary?.pricingInformation?.[0]?.fare?.lastTicketDate || 'N/A';
                const ticketTime = itinerary?.pricingInformation?.[0]?.fare?.lastTicketTime || 'N/A';
                const totalFare = itinerary?.pricingInformation?.[0]?.fare?.totalFare;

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
                                    operatingCode: sched.carrier?.operating || '',
                                    marketingCode: sched.carrier?.marketing || '',
                                    flightNumber: parseInt(sched.carrier?.operatingFlightNumber || '0', 10),
                                    departureAirport: sched.departure?.airport || '',
                                    departureCity: sched.departure?.city || '',
                                    departureCountry: sched.departure?.country || '',
                                    departureDate: currentDepartureDate,
                                    arrivalDate: arrivalDate,
                                    departureTime: sched.departure?.time || '',
                                    departureTerminal: sched.departure?.terminal || '',
                                    arrivalAirport: sched.arrival?.airport || '',
                                    arrivalCity: sched.arrival?.city || '',
                                    arrivalCountry: sched.arrival?.country || '',
                                    arrivalTime: sched.arrival?.time || '',
                                    arrivalTerminal: sched.arrival?.terminal || '',
                                    elapsedTime: sched.elapsedTime || 0,
                                    totalMiles: sched?.totalMilesFlown || 0,
                                    dateAdjustment: sched.arrival?.dateAdjustment || 0,
                                });
                            }
                        }
                    }
                }

                if (itinerary.pricingInformation?.length > 0) {
                    const firstPricing = itinerary.pricingInformation[0];
                    const passengerInfoList = firstPricing.fare?.passengerInfoList || [];
                    const refundable = firstPricing.fare?.passengerInfoList?.[0]?.passengerInfo?.nonRefundable || false;
                    const baggageAllowanceDescs = sabreData?.baggageAllowanceDescs || [];
                    const baggageAllowanceDescsMap: Record<string | number, BaggageAllowanceDescDto> =
                        Object.fromEntries(
                            baggageAllowanceDescs.map((desc: BaggageAllowanceDescDto) => [desc.id, desc])
                        );

                    for (const info of passengerInfoList) {
                        const pax = info.passengerInfo;
                        if (!pax) continue;
                        const passengerFare = pax.passengerTotalFare;
                        passengerInfos.push({
                            passengerType: pax.passengerType || 'ADT',
                            passengerNumber: pax.passengerNumber || 1,
                            cabinCode: pax?.fareComponents?.[0]?.segments?.[0]?.segment?.cabinCode || 'z',
                            bookingCode: pax?.fareComponents?.[0]?.segments?.[0]?.segment.bookingCode || '',
                            mealCode: pax?.fareComponents?.[0]?.segments?.[0]?.segment.mealCode || '',
                            nonRefundable: refundable || true,
                            currency: passengerFare?.currency || 'USD',
                            baseFare: passengerFare.equivalentAmount || 0,
                            taxFare: passengerFare.totalTaxAmount || 0,
                            totalFare:
                                passengerFare.totalFare ||
                                passengerFare.equivalentAmount + totalFare.totalTaxAmount ||
                                0,
                            baggageInfo: (pax.baggageInformation || []).map((baggage: baggageInformationDto) => {
                                const allowance = baggageAllowanceDescsMap[baggage.allowance.ref] || {};
                                const defaultDescription = formatDescriptionToKgOnly(allowance?.description1 || '');
                                const fallbackDescription = formatIfPieceCount(baggage.provisionType, allowance);

                                return {
                                    provisionType: baggage.provisionType || '',
                                    airlineCode: baggage.airlineCode || '',
                                    weight: allowance?.weight,
                                    unit: allowance?.unit || '',
                                    description: defaultDescription || fallbackDescription,
                                    description1: allowance?.description2,
                                };
                            }),
                            segmentDetails:
                                pax?.fareComponents?.flatMap((fc: { segments: segmentDTO[] }) =>
                                    fc.segments.map((seg) => ({
                                        bookingCode: seg?.segment?.bookingCode || '',
                                        cabinCode: seg?.segment?.cabinCode || '',
                                        mealCode: seg?.segment?.mealCode,
                                        seatsAvailable: seg?.segment?.seatsAvailable ?? '',
                                        availabilityBreak: seg?.segment?.availabilityBreak,
                                    }))
                                ) || [],
                        });
                    }
                }

                if (schedules.length > 0) {
                    const departureTime = schedules[0]?.departureTime || '';
                    const arrivalTime = schedules[schedules.length - 1]?.arrivalTime || '';

                    itineraries.push({
                        gds: 'Sabre',
                        originCode: schedules[0].departureAirport || '',
                        destinationCode: schedules[schedules.length - 1].arrivalAirport || '',
                        departureDate: schedules[0].departureDate || '',
                        arrivalDate: schedules[schedules.length - 1].arrivalDate || '',
                        departureTime: departureTime,
                        arrivalTime: arrivalTime,
                        ticketDate: ticketDate || '',
                        ticketTime: ticketTime || '',
                        totalStops: schedules.length - 1,
                        flightDuration: itinerary.totalFlightDuration || 0,
                        layoverTime: itinerary.totalLayoverTime || '0:00',
                        airlineCode: schedules[0]?.operatingCode || '',
                        airlineName: schedules[0]?.marketingCode || '',
                        airlineLogo: schedules[0]?.operatingCode
                            ? `https://pics.avs.io/200/200/${schedules[0]?.operatingCode}@2x.png`
                            : `https://pics.avs.io/200/200/${schedules[0]?.marketingCode}@2x.png`,
                        nonRefundable:
                            itinerary?.pricingInformation?.[0].fare.passengerInfoList?.[0].passengerInfo
                                .nonRefundable || false,
                        totalSeats:
                            itinerary?.pricingInformation?.[0]?.fare?.passengerInfoList?.[0]?.passengerInfo
                                ?.fareComponents?.[0]?.segments?.[0]?.segment?.seatsAvailable || -1,
                        schedules,
                        passengerInfos: passengerInfos,
                        fareDetails: {
                            currency: totalFare?.currency || 'USD',
                            baseFare: totalFare?.equivalentAmount || 0,
                            taxFare: totalFare?.totalTaxAmount || 0,
                            totalFare: totalFare?.totalPrice || 0,
                        },
                        itineraryLegDescs: schedules.map((s) => ({
                            departureLocation: s.departureAirport,
                            departureDateTime: `${s.departureDate}T${s.departureTime}`,
                            arrivalLocation: s.arrivalAirport,
                            arrivalDateTime: `${s.arrivalDate}T${s.arrivalTime}`,
                        })),
                    });
                }
            }
        }

        return itineraries;
    }
    static normalizeResponse(sabreResponse: any, input: BfmRequestInput): GroupedItineraryResponseDto {
        const data = sabreResponse || {};
        let legDescription = {
            DepartureDate: '',
            DepartureLocation: '',
            ArrivalLocation: '',
        };

        if (data?.itineraryGroups?.[0]?.itineraries?.[0]?.legs?.[0]) {
            const firstLeg = data.itineraryGroups[0].itineraries[0].legs[0];
            legDescription = {
                DepartureDate: firstLeg.departureDate || '',
                DepartureLocation: firstLeg.departureLocation || '',
                ArrivalLocation: firstLeg.arrivalLocation || '',
            };
        }

        return {
            statistics: data?.statistics?.itineraryCount || 0,
            LegDescription: this.getLegDescriptionFromInput(input),
            sortedItineraries: this.getSortedItineraries(data) || [],
        };
    }
}
