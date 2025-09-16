import { Injectable } from '@nestjs/common';
import {
    FlightSegmentDto,
    itemDto,
    ItineraryPriceDto,
    PricedItinerary,
    PriceQuote,
    SabrePnrResponseDto,
} from '@/pnr/dtos/sabre-pnr-response.dto';
import { FlightDetailDto, PnrErrorResponseDto, PnrSuccessResponseDto } from '@/pnr/dtos/pnr-response.dto';
import { DateUtil } from '@/common/utils/date-format.util';

@Injectable()
export class NormalizePnrResponse {
    normalizePnrResponse(sabreResponse: SabrePnrResponseDto): PnrSuccessResponseDto | PnrErrorResponseDto {
        const itinerary = sabreResponse.CreatePassengerNameRecordRS.TravelItineraryRead.TravelItinerary;
        const itineraryInfo = itinerary.ItineraryInfo;
        const itineraryId = itinerary.ItineraryRef.ID;
        const reservationItems: itemDto[] = itineraryInfo.ReservationItems.Item || [];

        const flightDetails: FlightDetailDto[] = reservationItems.flatMap((item: itemDto) => {
            const air = item?.Product?.ProductDetails?.Air;

            return (item?.FlightSegment || []).map((seg: FlightSegmentDto) => ({
                airline: seg?.MarketingAirline?.Code || air?.MarketingAirlineCode || 'Unknown',
                flightNumber: seg?.FlightNumber || air?.FlightNumber || 'Unknown',
                departureAirport: seg?.OriginLocation?.LocationCode || air?.DepartureAirport || 'Unknown',
                departureTerminal:
                    seg?.OriginLocation?.Terminal ||
                    air?.DepartureTerminalName ||
                    air?.DepartureTerminalCode ||
                    'Unknown',
                departureDateTime: seg?.DepartureDateTime || air?.DepartureDateTime || 'Unknown',
                arrivalAirport: seg?.DestinationLocation?.LocationCode || air?.ArrivalAirport || 'Unknown',
                arrivalTerminal:
                    seg?.DestinationLocation?.Terminal ||
                    air?.ArrivalTerminalName ||
                    air?.ArrivalTerminalCode ||
                    'Unknown',
                arrivalDateTime:
                    DateUtil.fixPartialDate(seg?.ArrivalDateTime) ||
                    DateUtil.fixPartialDate(air?.ArrivalDateTime) ||
                    'Unknown',
                cabinClass: seg?.Cabin?.Code || air?.Cabin?.code || 'Unknown',
                aircraft: seg?.Equipment?.AirEquipType || air?.EquipmentType || 'Unknown',
                distance: seg?.AirMilesFlown || air?.AirMilesFlown || 0,
                duration:
                    typeof air?.ElapsedTime === 'number' ? `${air.ElapsedTime} mins` : air?.ElapsedTime || 'Unknown',
                mealCode: seg?.Meal?.[0]?.Code || air?.MealCode?.[0] || 'Unknown',
            }));
        });
        const baggageProvisions =
            sabreResponse?.CreatePassengerNameRecordRS?.AirPrice?.[0]?.PriceQuote?.MiscInformation
                ?.HeaderInformation?.[0]?.Text || [];
        const totalsArray: any[] = [];
        const priceItinerary: ItineraryPriceDto = itineraryInfo?.ItineraryPricing;
        priceItinerary?.PriceQuote.forEach((quote: PriceQuote) => {
            quote.PricedItinerary.forEach((itinerary: PricedItinerary) => {
                const PassengerType = itinerary.AirItineraryPricingInfo?.PassengerTypeQuantity[0]?.Code;
                const passengerQuantity = itinerary.AirItineraryPricingInfo?.PassengerTypeQuantity[0]?.Quantity;
                const totals = itinerary.AirItineraryPricingInfo?.ItinTotalFare;
                const totalFareArray = totals[0]?.Totals;
                const taxes = totals[0]?.Taxes || {};

                if (totals || PassengerType) {
                    totalsArray.push({
                        TotalFare: totalFareArray,
                        Taxes: taxes,
                        PassengerType: PassengerType || 'No passenger type data available',
                        passengerQuantity: passengerQuantity || 'No Passenger quantity data available',
                    });
                }
            });
        });
        const totalPriceDetails =
            sabreResponse?.CreatePassengerNameRecordRS?.TravelItineraryRead?.TravelItinerary?.ItineraryInfo
                ?.ItineraryPricing?.PriceQuoteTotals;

        const TotalFare = {
            baseFare: totalPriceDetails?.BaseFare?.Amount,
            equivFare: totalPriceDetails?.EquivFare?.Amount,
            taxes: totalPriceDetails?.Taxes?.Tax?.Amount,
            totalFare: totalPriceDetails?.TotalFare?.Amount,
        };

        const lastTicketingDateStr =
            sabreResponse?.CreatePassengerNameRecordRS?.AirPrice?.[0]?.PriceQuote?.MiscInformation
                ?.HeaderInformation?.[0]?.LastTicketingDate;

        let lastTicketingTimestamp: number = 0;

        if (lastTicketingDateStr) {
            try {
                const [monthDay, time] = lastTicketingDateStr.split('T');
                const [month, day] = monthDay.split('-');

                const firstSegment = reservationItems[0]?.FlightSegment?.[0];
                if (firstSegment && firstSegment.DepartureDateTime) {
                    const departureDate = new Date(firstSegment.DepartureDateTime);
                    const year = departureDate.getFullYear();

                    const lastTicketingDate = new Date(`${year}-${month}-${day}T${time}:00Z`);

                    lastTicketingTimestamp = Math.floor(lastTicketingDate.getTime() / 1000);
                }
            } catch (error) {
                console.error('Error parsing last ticketing date:', error);
            }
        }
        return {
            success: true,
            data: sabreResponse.CreatePassengerNameRecordRS,
            pnrId: itineraryId,
            segment: flightDetails,
            baggageDetails: baggageProvisions,
            price: totalsArray,
            totalPrice: TotalFare,
            lastTicketingDate: lastTicketingTimestamp,
        };
    }
}
