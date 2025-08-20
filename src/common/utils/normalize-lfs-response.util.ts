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

@Injectable()
export class NormalizeLfsResponse {
    private static addMarkupToFare(
        totalFare: totalFareDto | undefined,
        markups: { adminMarkup?: number; agencyMarkup?: number } | null
    ): totalFareDto | undefined {
        if (!totalFare) return totalFare;
        const adminMarkup = Number(markups?.adminMarkup || 0);
        const agencyMarkup = Number(markups?.agencyMarkup || 0);
        const totalMarkup = adminMarkup + agencyMarkup;
        return {
            ...totalFare,
            totalPrice: Number(totalFare.totalPrice || 0) + totalMarkup,
            equivalentAmount: Number(totalFare.equivalentAmount || 0) + totalMarkup,
            baseFareAmount: Number(totalFare.baseFareAmount || 0) + totalMarkup,
        };
    }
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
    ): ScheduleDto[] {
        const schedules: ScheduleDto[] = [];
        if (!itinerary.legs) return schedules;

        for (let legIndex = 0; legIndex < itinerary.legs.length; legIndex++) {
            const legRef = itinerary.legs[legIndex];
            const leg = legMap[legRef?.ref];
            if (!leg) continue;

            const groupLegDesc = group?.groupDescription?.legDescriptions?.[legIndex];
            const baseDepartureDate = groupLegDesc?.departureDate;
            if (!baseDepartureDate) continue;

            let previousArrivalDate = baseDepartureDate;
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
                schedules.push(<ScheduleDto>{
                    ref: sched.id || '',
                    operatingCode: sched.carrier?.operating || '',
                    marketingCode: sched.carrier?.marketing || '',
                    flightNumber: parseInt(String(sched.carrier?.operatingFlightNumber || '0'), 10),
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

        const adminMarkupPax = Number(markups?.adminMarkup || 0);
        const agencyMarkupPax = Number(markups?.agencyMarkup || 0);
        const totalMarkupPax = adminMarkupPax + agencyMarkupPax;
        const totalPassengers = passengerInfoList.reduce((sum: number, p: any) => {
            const num = p?.passengerInfo?.passengerNumber ?? 1;
            return sum + Number(num || 0);
        }, 0);
        const perPaxMarkup = totalPassengers > 0 ? totalMarkupPax / totalPassengers : 0;

        for (const info of passengerInfoList) {
            const pax = info.passengerInfo;
            if (!pax) continue;

            const passengerFare = pax.passengerTotalFare;
            const baseFare = Number(passengerFare?.equivalentAmount || 0) + perPaxMarkup;
            const taxFare = passengerFare?.totalTaxAmount || 0;
            const totalFare =
                (passengerFare?.totalFare ??
                    Number(passengerFare?.equivalentAmount || 0) + (passengerFare?.totalTaxAmount || 0)) + perPaxMarkup;
            const passengerNumber = pax.passengerNumber || 1;

            passengerInfos.push({
                passengerType: pax.passengerType || 'ADT',
                passengerNumber: passengerNumber,
                cabinCode: pax?.fareComponents?.[0]?.segments?.[0]?.segment?.cabinCode || 'z',
                bookingCode: pax?.fareComponents?.[0]?.segments?.[0]?.segment.bookingCode || '',
                mealCode: pax?.fareComponents?.[0]?.segments?.[0]?.segment.mealCode || '',
                nonRefundable: !isRefundable,
                currency: passengerFare?.currency || 'USD',
                baseFare,
                taxFare,
                totalFare,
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
                const totalFare: totalFareDto | undefined = this.addMarkupToFare(
                    pricingInfo?.totalFare,
                    markups || null
                );

                const schedules = this.buildSchedules(itinerary, legMap, scheduleMap, group);
                const passengerInfos = this.buildPassengerInfos(
                    itinerary,
                    sabreData.baggageAllowanceDescs || [],
                    markups || null
                );

                if (schedules.length > 0) {
                    const firstSchedule = schedules[0];
                    const lastSchedule = schedules[schedules.length - 1];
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
                        airlineName: firstSchedule.marketingCode,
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

    static normalizeLfsResponse(
        sabreResponse: groupedItineraryResponseDto,
        input: RevalidateDto,
        markups?: { adminMarkup?: number; agencyMarkup?: number } | null
    ): GroupedItineraryResponseDto {
        const data: groupedItineraryResponseDto = sabreResponse || {};
        return {
            statistics: data?.statistics?.itineraryCount || 0,
            messages: data.messages,
            LegDescription: this.getLegDescriptionFromInput(input),
            sortedItineraries: this.getSortedItineraries(data, markups || null) || [],
        };
    }
}
