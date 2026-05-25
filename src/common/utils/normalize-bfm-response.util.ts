import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { BfmRequestInput } from '@/bfm/bfm.schema';
import {
    GroupedItineraryResponseDto,
    PassengerInfoDto,
    ScheduleDto,
    SortedItineraryDto,
    TaxInfoDto,
} from '@/bfm/dtos/bfm.dto';
import {
    BaggageAllowanceDescDto,
    baggageInformationDto,
    groupedItineraryResponseDto,
    LegDescsDto,
    ScheduleDescsDto,
    segmentDTO,
    TaxSummaryDescDto,
    totalFareDto,
} from '@/bfm/dtos/sabre-bfm.dto';
import { formatDescriptionToKgOnly, formatIfPieceCount } from '@/common/utils/baggage.util';
import { MarkupUtil } from '@/common/utils/markup.util';
import { getAirlineName } from '@/common/utils/airline.util';
import { getAirportLocation } from '@/common/utils/airport.util';

@Injectable()
export class NormalizeResponse {
    private readonly logger = new Logger(NormalizeResponse.name);
    constructor(private readonly markupUtil: MarkupUtil) {}
    getLegDescriptionFromInput(input: BfmRequestInput): {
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

    private buildTaxSummaryMap(
        taxSummaryDescs: TaxSummaryDescDto[] // ← was any[]
    ): Map<number, { code: string; amount: number; currency: string; description?: string }> {
        const map = new Map<number, { code: string; amount: number; currency: string; description?: string }>();
        for (const tax of taxSummaryDescs ?? []) {
            if (tax?.id != null) {
                map.set(tax.id, {
                    code: tax.code ?? '',
                    amount: tax.amount ?? 0,
                    currency: tax.currency ?? '',
                    description: tax.description ?? undefined,
                });
            }
        }
        return map;
    }

    private resolveTaxes(
        taxRefs: { ref: number }[],
        taxSummaryMap: Map<number, { code: string; amount: number; currency: string; description?: string }>
    ): TaxInfoDto[] {
        if (!Array.isArray(taxRefs)) return [];

        return taxRefs
            .map((taxRef) => {
                const tax = taxSummaryMap.get(taxRef?.ref);
                if (!tax) return null;
                return {
                    code: tax.code,
                    amount: tax.amount,
                    currency: tax.currency,
                    description: tax.description,
                } as TaxInfoDto;
            })
            .filter((t): t is TaxInfoDto => t !== null);
    }

    getSortedItineraries(
        sabreData: groupedItineraryResponseDto,
        markups?: { adminMarkup?: number; agencyMarkup?: number } | null
    ): SortedItineraryDto[] {
        const itineraries: SortedItineraryDto[] = [];
        const groups = sabreData?.itineraryGroups || [];
        const legDescs = sabreData?.legDescs || [];

        const legMap = legDescs.reduce(
            (map: Record<string, LegDescsDto>, desc: LegDescsDto) => {
                if (desc?.id) map[desc.id] = desc;
                return map;
            },
            {} as Record<string, LegDescsDto>
        );

        const scheduleDescs = sabreData?.scheduleDescs || [];
        const scheduleMap = scheduleDescs.reduce(
            (map: Record<string, ScheduleDescsDto>, desc: ScheduleDescsDto) => {
                if (desc?.id) map[desc.id] = desc;
                return map;
            },
            {} as Record<string, ScheduleDescsDto>
        );

        const taxSummaryMap = this.buildTaxSummaryMap(sabreData?.taxSummaryDescs ?? []);

        for (const group of groups) {
            const itinerariesInGroup = group.itineraries || [];

            for (const itinerary of itinerariesInGroup) {
                const schedules: ScheduleDto[][] = [];
                const passengerInfos: PassengerInfoDto[] = [];
                const ticketDate = itinerary?.pricingInformation?.[0]?.fare?.lastTicketDate || 'N/A';
                const ticketTime = itinerary?.pricingInformation?.[0]?.fare?.lastTicketTime || 'N/A';
                const passengerInfoListForTotal = itinerary?.pricingInformation?.[0]?.fare?.passengerInfoList || [];

                const totalPassengersForFare = (passengerInfoListForTotal || []).reduce((sum: number, p: any) => {
                    const num = p?.passengerInfo?.passengerNumber ?? 1;
                    return sum + Number(num || 0);
                }, 0);
                const totalFare: totalFareDto | undefined = MarkupUtil.addMarkupToFare(
                    itinerary?.pricingInformation?.[0]?.fare?.totalFare,
                    markups || null,
                    totalPassengersForFare || 1
                );

                if (Array.isArray(itinerary?.legs)) {
                    for (let legIndex = 0; legIndex < itinerary.legs.length; legIndex++) {
                        const legRef = itinerary.legs[legIndex];
                        if (!legRef?.ref) {
                            this.logger.warn(`Missing legRef or ref at legIndex ${legIndex}`);
                            continue;
                        }

                        const leg = legMap[legRef.ref];
                        if (!leg) {
                            this.logger.warn(`Leg not found for ref ${legRef.ref}`);
                            continue;
                        }

                        const groupLegDesc = group?.groupDescription?.legDescriptions?.[legIndex];
                        const baseDepartureDate = groupLegDesc?.departureDate;

                        if (!baseDepartureDate) {
                            this.logger.warn(` No departureDate for legIndex ${legIndex}`);
                            continue;
                        }

                        let previousArrivalDate = baseDepartureDate;
                        const legSchedules: ScheduleDto[] = [];

                        if (Array.isArray(leg?.schedules)) {
                            for (const sRef of leg.schedules) {
                                if (!sRef?.ref) {
                                    this.logger.warn(`Missing sRef or ref in schedules for legIndex ${legIndex}`);
                                    continue;
                                }

                                const sched = scheduleMap[sRef.ref];
                                if (!sched) {
                                    this.logger.warn(`Schedule not found for ref ${sRef.ref}`);
                                    continue;
                                }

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
                                    ref: String(sched.id) || '',
                                    operatingCode: sched.carrier?.operating || '',
                                    marketingCode: sched.carrier?.marketing || '',
                                    flightNumber: parseInt(String(sched.carrier?.operatingFlightNumber || '0'), 10),
                                    departureAirport: sched.departure?.airport || '',
                                    departureCity: sched.departure?.city || '',
                                    departureCountry: sched.departure?.country || '',
                                    departureAirportLocation: getAirportLocation(sched.departure?.airport) || '',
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
                        }

                        if (legSchedules.length > 0) {
                            schedules.push(legSchedules);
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

                    const perPaxMarkup = MarkupUtil.calculatePerPassengerMarkup(passengerInfoList, markups || null);

                    for (const info of passengerInfoList) {
                        const pax = info.passengerInfo;
                        if (!pax) continue;

                        const passengerFare = pax.passengerTotalFare;
                        const taxes: TaxInfoDto[] = this.resolveTaxes(pax.taxSummaries ?? [], taxSummaryMap);

                        passengerInfos.push({
                            passengerType: pax.passengerType || 'ADT',
                            passengerNumber: pax.passengerNumber || 1,
                            cabinCode: pax?.fareComponents?.[0]?.segments?.[0]?.segment?.cabinCode || 'Y',
                            bookingCode: pax?.fareComponents?.[0]?.segments?.[0]?.segment?.bookingCode || '',
                            mealCode: pax?.fareComponents?.[0]?.segments?.[0]?.segment?.mealCode || '',
                            nonRefundable: refundable || true,
                            currency: passengerFare?.currency || 'USD',
                            ...(() => {
                                const adj = MarkupUtil.applyMarkupToPassengerFare(passengerFare, perPaxMarkup);
                                return {
                                    baseFare: adj.baseFare,
                                    taxFare: adj.taxFare,
                                    totalFare: adj.totalFare,
                                };
                            })(),
                            taxes,
                            baggageInfo: (pax.baggageInformation || []).map((baggage: baggageInformationDto) => {
                                const allowanceRef = baggage?.allowance?.ref;
                                const allowance: BaggageAllowanceDescDto | {} =
                                    allowanceRef && baggageAllowanceDescsMap[allowanceRef]
                                        ? baggageAllowanceDescsMap[allowanceRef]
                                        : {};

                                const defaultDescription = formatDescriptionToKgOnly(
                                    (allowance as BaggageAllowanceDescDto)?.description1 || ''
                                );
                                const fallbackDescription = formatIfPieceCount(
                                    baggage.provisionType,
                                    allowance as BaggageAllowanceDescDto
                                );

                                return {
                                    provisionType: baggage.provisionType || '',
                                    airlineCode: baggage.airlineCode || '',
                                    weight: (allowance as BaggageAllowanceDescDto)?.weight,
                                    unit: (allowance as BaggageAllowanceDescDto)?.unit || '',
                                    description: defaultDescription || fallbackDescription,
                                    description1: (allowance as BaggageAllowanceDescDto)?.description2,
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
                    const flatSchedules = schedules.flat();
                    const departureTime = flatSchedules[0]?.departureTime || '';
                    const arrivalTime = flatSchedules.at(-1)?.arrivalTime || '';

                    itineraries.push({
                        id: itineraries.length + 1,
                        gds: 'Sabre',
                        originCode: flatSchedules[0]?.departureAirport || '',
                        destinationCode: flatSchedules.at(-1)?.arrivalAirport || '',
                        departureDate: flatSchedules[0]?.departureDate || '',
                        arrivalDate: flatSchedules.at(-1)?.arrivalDate || '',
                        departureTime,
                        arrivalTime,
                        ticketDate: ticketDate || '',
                        ticketTime: ticketTime || '',
                        totalStops: flatSchedules.length - 1,
                        airlineCode: flatSchedules[0]?.operatingCode || '',
                        airlineName: getAirlineName(flatSchedules[0]?.marketingCode),
                        airlineLogo: flatSchedules[0]?.operatingCode
                            ? `https://pics.avs.io/200/200/${flatSchedules[0]?.operatingCode}@2x.png`
                            : `https://pics.avs.io/200/200/${flatSchedules[0]?.marketingCode}@2x.png`,
                        nonRefundable:
                            itinerary?.pricingInformation?.[0]?.fare?.passengerInfoList?.[0]?.passengerInfo
                                ?.nonRefundable || false,
                        totalSeats:
                            itinerary?.pricingInformation?.[0]?.fare?.passengerInfoList?.[0]?.passengerInfo
                                ?.fareComponents?.[0]?.segments?.[0]?.segment?.seatsAvailable || -1,
                        schedules,
                        passengerInfos,
                        fareDetails: {
                            currency: totalFare?.currency || 'USD',
                            baseFare: totalFare?.equivalentAmount || 0,
                            taxFare: totalFare?.totalTaxAmount || 0,
                            totalFare: totalFare?.totalPrice || 0,
                        },
                        itineraryLegDescs: flatSchedules.map((s) => ({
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
    async normalizeResponse(
        sabreResponse: groupedItineraryResponseDto,
        input: BfmRequestInput,
        userToken: any
    ): Promise<GroupedItineraryResponseDto> {
        const data = sabreResponse || {};
        const markups = await this.markupUtil.checkUser(userToken);
        this.logger.log('markups', markups);
        const sortedItineraries = this.getSortedItineraries(data, markups) || [];

        if (!sortedItineraries.length) {
            throw new BadRequestException('No itineraries found in Sabre response');
        }
        return {
            statistics: data?.statistics?.itineraryCount || 0,
            messages: data.messages,
            LegDescription: this.getLegDescriptionFromInput(input),
            sortedItineraries,
        };
    }
}
