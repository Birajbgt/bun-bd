import { Injectable } from '@nestjs/common';
import { GroupedItineraryResponseDto, PassengerInfoDto, ScheduleDto, SortedItineraryDto } from '@/bfm/dtos/bfm.dto';
import {
    BaggageAllowanceDescDto,
    baggageInformationDto,
    groupedItineraryResponseDto,
    itinerariesDto,
    itineraryGroupsDto,
    LegDescsDto,
    ScheduleDescsDto,
    segmentDTO,
    totalFareDto,
} from '@/bfm/dtos/sabre-bfm.dto';
import { formatDescriptionToKgOnly, formatIfPieceCount } from '@/common/utils/baggage.util';
import { RevalidateDto } from '@/lfs/lfs.schema';
import { MarkupUtil } from '@/common/utils/markup.util';
import { getAirlineName } from '@/common/utils/airline.util';
import { getAirportLocation } from '@/common/utils/airport.util';
import { SabreAdapterService } from '@/adapters/sabre/bfm.adapter';

interface FlightSegmentSimple {
    origin: string;
    destination: string;
    carrier: string;
    departureDate: string;
}
@Injectable()
export class NormalizeLfsResponse {
    static getLegDescriptionFromInput(input: RevalidateDto): {
        DepartureDate: string;
        DepartureLocation: string;
        ArrivalLocation: string;
    } {
        if (!input.query || input.query.length === 0) {
            return {
                DepartureDate: '',
                DepartureLocation: '',
                ArrivalLocation: '',
            };
        }
        const firstSegment = input.query[0];
        return {
            DepartureDate: firstSegment.departureDateTime,
            DepartureLocation: firstSegment.originLocation,
            ArrivalLocation: firstSegment.destinationLocation,
        };
    }

    private static buildSchedules(
        itinerary: itinerariesDto,
        legMap: Record<string, LegDescsDto>,
        scheduleMap: Record<string, ScheduleDescsDto>,
        group: itineraryGroupsDto
    ): ScheduleDto[][] {
        const schedules: ScheduleDto[][] = [];

        for (let legIndex = 0; legIndex < (itinerary.legs || []).length; legIndex++) {
            const legRef = itinerary.legs[legIndex];
            const leg = legMap[legRef?.ref];
            if (!leg) continue;

            const groupLegDesc = group?.groupDescription?.legDescriptions?.[legIndex];
            const baseDepartureDate = groupLegDesc?.departureDate;
            if (!baseDepartureDate) continue;

            let previousArrivalDate = baseDepartureDate;
            const legSchedules: ScheduleDto[] = [];

            for (const sRef of leg.schedules || []) {
                const sched = scheduleMap[sRef?.ref];
                if (!sched) continue;

                const currentDepartureDate = previousArrivalDate;
                let arrivalDate = currentDepartureDate;
                const dateAdjustment = Number(sched?.arrival?.dateAdjustment || 0);
                if (dateAdjustment > 0) {
                    const depDateObj = new Date(currentDepartureDate);
                    depDateObj.setDate(depDateObj.getDate() + dateAdjustment);
                    arrivalDate = depDateObj.toISOString().split('T')[0];
                }

                previousArrivalDate = arrivalDate;

                legSchedules.push({
                    ref: String(sched.id || ''),
                    operatingCode: sched.carrier?.operating || '',
                    marketingCode: sched.carrier?.marketing || '',
                    flightNumber: parseInt(String(sched.carrier?.operatingFlightNumber || '0'), 10),
                    departureAirport: sched.departure?.airport || '',
                    departureAirportLocation: getAirportLocation(sched.departure?.airport) || '',
                    departureCity: sched.departure?.city || '',
                    departureCountry: sched.departure?.country || '',
                    departureDate: currentDepartureDate,
                    arrivalDate: arrivalDate,
                    departureTime: sched.departure?.time || '',
                    departureTerminal: sched.departure?.terminal || '',
                    arrivalAirport: sched.arrival?.airport || '',
                    arrivalAirportLocation: getAirportLocation(sched.arrival?.airport) || '',
                    arrivalCity: sched.arrival?.city || '',
                    arrivalCountry: sched.arrival?.country || '',
                    arrivalTime: sched.arrival?.time || '',
                    arrivalTerminal: sched.arrival?.terminal || '',
                    elapsedTime: sched.elapsedTime || 0,
                    totalMiles: sched?.totalMilesFlown || 0,
                    dateAdjustment: Number(sched.arrival?.dateAdjustment || 0),
                });
            }
            if (legSchedules.length > 0) {
                schedules.push(legSchedules);
            }
        }
        return schedules;
    }
    private static buildPassengerInfos(
        itinerary: itinerariesDto,
        baggageAllowanceDescs: BaggageAllowanceDescDto[],
        markups?: { adminMarkup?: number; agencyMarkup?: number } | null
    ): PassengerInfoDto[] {
        const passengerInfos: PassengerInfoDto[] = [];
        if (!itinerary.pricingInformation?.[0]) return passengerInfos;

        const firstPricing = itinerary.pricingInformation[0];
        const passengerInfoList = firstPricing.fare?.passengerInfoList || [];
        const isRefundable = !firstPricing.fare?.passengerInfoList?.[0]?.passengerInfo?.nonRefundable;
        const baggageMap: Record<string | number, BaggageAllowanceDescDto> = Object.fromEntries(
            baggageAllowanceDescs.map((desc) => [desc.id, desc])
        );

        const perPaxMarkup = MarkupUtil.calculatePerPassengerMarkup(passengerInfoList, markups || null);

        for (const info of passengerInfoList) {
            const pax = info.passengerInfo;
            if (!pax) continue;

            const passengerFare = pax.passengerTotalFare;
            const adj = MarkupUtil.applyMarkupToPassengerFare(passengerFare, perPaxMarkup);
            const passengerNumber = pax.passengerNumber || 1;

            passengerInfos.push({
                passengerType: pax.passengerType || 'ADT',
                passengerNumber: passengerNumber,
                cabinCode: pax?.fareComponents?.[0]?.segments?.[0]?.segment?.cabinCode || 'z',
                bookingCode: pax?.fareComponents?.[0]?.segments?.[0]?.segment.bookingCode || '',
                mealCode: pax?.fareComponents?.[0]?.segments?.[0]?.segment.mealCode || '',
                nonRefundable: !isRefundable,
                currency: passengerFare?.currency || 'USD',
                baseFare: adj.baseFare,
                taxFare: adj.taxFare,
                totalFare: adj.totalFare,
                taxes: [],
                baggageInfo: (pax.baggageInformation || []).map((baggage: baggageInformationDto) => {
                    const allowance = baggageMap[baggage.allowance.ref] || {};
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
        return passengerInfos;
    }

    static getSortedItineraries(
        sabreData: groupedItineraryResponseDto,
        markups?: { adminMarkup?: number; agencyMarkup?: number } | null
    ): SortedItineraryDto[] {
        const itineraries: SortedItineraryDto[] = [];
        const groups = sabreData?.itineraryGroups || [];

        const legMap = (sabreData?.legDescs || []).reduce(
            (map: Record<string, LegDescsDto>, desc) => (desc?.id ? { ...map, [desc.id]: desc } : map),
            {}
        );

        const scheduleMap = (sabreData?.scheduleDescs || []).reduce(
            (map: Record<string, ScheduleDescsDto>, desc) => (desc?.id ? { ...map, [desc.id]: desc } : map),
            {}
        );

        for (const group of groups) {
            for (const itinerary of group.itineraries || []) {
                const pricingInfo = itinerary.pricingInformation?.[0]?.fare;
                const ticketDate = pricingInfo?.lastTicketDate || 'N/A';
                const ticketTime = pricingInfo?.lastTicketTime || 'N/A';
                const passengerInfoListForTotal = pricingInfo?.passengerInfoList || [];
                const totalPassengersForFare = (passengerInfoListForTotal || []).reduce((sum: number, p: any) => {
                    const num = p?.passengerInfo?.passengerNumber ?? 1;
                    return sum + Number(num || 0);
                }, 0);
                const totalFare: totalFareDto | undefined = MarkupUtil.addMarkupToFare(
                    pricingInfo?.totalFare,
                    markups || null,
                    totalPassengersForFare || 1
                );

                const schedules = this.buildSchedules(itinerary, legMap, scheduleMap, group);
                const passengerInfos = this.buildPassengerInfos(
                    itinerary,
                    sabreData.baggageAllowanceDescs || [],
                    markups || null
                );
                if (schedules.length > 0) {
                    const firstLeg = schedules[0];
                    const lastLeg = schedules[schedules.length - 1];
                    const firstSchedule = firstLeg[0];
                    const lastSchedule = lastLeg[lastLeg.length - 1];

                    const operatingCode = firstSchedule.operatingCode || firstSchedule.marketingCode;

                    itineraries.push({
                        id: itineraries.length + 1,
                        gds: 'Sabre',
                        originCode: firstSchedule.departureAirport,
                        destinationCode: lastSchedule.arrivalAirport,
                        departureDate: firstSchedule.departureDate,
                        arrivalDate: lastSchedule.arrivalDate,
                        departureTime: firstSchedule.departureTime,
                        arrivalTime: lastSchedule.arrivalTime,
                        ticketDate,
                        ticketTime,
                        totalStops: schedules.length - 1,
                        airlineCode: operatingCode,
                        airlineName: getAirlineName(firstSchedule.marketingCode),
                        airlineLogo: `https://pics.avs.io/200/200/${operatingCode}@2x.png`,
                        nonRefundable: passengerInfos[0]?.nonRefundable ?? true,
                        totalSeats:
                            itinerary?.pricingInformation?.[0]?.fare?.passengerInfoList?.[0]?.passengerInfo
                                ?.fareComponents?.[0]?.segments?.[0]?.segment?.seatsAvailable ?? -1,
                        schedules,
                        passengerInfos,
                        fareDetails: {
                            currency: totalFare?.currency || 'USD',
                            baseFare: totalFare?.equivalentAmount || 0,
                            taxFare: totalFare?.totalTaxAmount || 0,
                            totalFare: totalFare?.totalPrice || 0,
                        },
                        itineraryLegDescs: schedules.flat().map((s) => ({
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
    static getFareInputFromItinerary(
        itinerary: any,
        fareBasisList: string[]
    ): { segments: FlightSegmentSimple[]; fareBasis: string }[] | null {
        if (!itinerary.schedules || itinerary.schedules.length === 0) return null;

        const flatSegments: FlightSegmentSimple[] = [];

        for (const leg of itinerary.schedules) {
            for (const sched of leg) {
                flatSegments.push({
                    origin: sched.departureAirport,
                    destination: sched.arrivalAirport,
                    carrier: sched.marketingCode || sched.operatingCode,
                    departureDate: sched.departureDate?.slice(5, 10),
                });
            }
        }

        const requests: { segments: FlightSegmentSimple[]; fareBasis: string }[] = [];

        flatSegments.forEach((segment, index) => {
            requests.push({
                segments: [segment],
                fareBasis: fareBasisList[index] || '',
            });
        });

        return requests;
    }
    static async fetchFareDetails(
        itinerary: any,
        fareService: SabreAdapterService,
        fareBasisList: string[]
    ): Promise<any[] | null> {
        const requestList = this.getFareInputFromItinerary(itinerary, fareBasisList);
        if (!requestList || requestList.length === 0) return null;
        const responses: (any | null)[] = [];
        for (const req of requestList) {
            try {
                const fareResponse = await fareService.getFare(req);
                responses.push(fareResponse);
            } catch (err) {
                console.error("Fare request failed:", err);
                responses.push(null);
            }
        }

        return responses;
    }

    // static getFareBasis(data: groupedItineraryResponseDto): string | null {
    //     try {
    //         console.log(JSON.stringify(data?.fareComponentDescs));
    //         return data?.fareComponentDescs?.[0]?.fareBasisCode;
    //     } catch {
    //         return null;
    //     }
    // }
    static getFareBasis(data: groupedItineraryResponseDto): string[] {
        try {
            console.log(JSON.stringify(data?.fareComponentDescs));
            return data?.fareComponentDescs?.map((fc) => fc.fareBasisCode).filter(Boolean) || [];
        } catch {
            return [];
        }
    }

    static async normalizeLfsResponse(
        sabreResponse: groupedItineraryResponseDto,
        input: RevalidateDto,
        fareService: SabreAdapterService,
        markups?: { adminMarkup?: number; agencyMarkup?: number } | null
    ): Promise<GroupedItineraryResponseDto> {
        const data: groupedItineraryResponseDto = sabreResponse || {};
        const sortedItineraries = this.getSortedItineraries(data, markups || null) || [];
        const fare = this.getFareBasis(data);

        const itinerariesWithFareDetails = await Promise.all(
            sortedItineraries.map(async (itinerary) => {
                const fareDetails = await this.fetchFareDetails(itinerary, fareService, fare);
                return {
                    ...itinerary,
                    externalFareDetails: fareDetails || null,
                };
            })
        );
        console.log(JSON.stringify(itinerariesWithFareDetails?.[0].externalFareDetails));

        return {
            statistics: data?.statistics?.itineraryCount || 0,
            messages: data.messages,
            LegDescription: this.getLegDescriptionFromInput(input),
            sortedItineraries: itinerariesWithFareDetails,
        };
    }
}
