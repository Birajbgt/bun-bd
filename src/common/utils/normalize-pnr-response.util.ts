import { Injectable } from '@nestjs/common';
import { FlightSegmentDto, itemDto, SabrePnrResponseDto } from '@/pnr/dtos/sabre-pnr-response.dto';

@Injectable()
export class NormalizePnrResponse {
    normalizePnrResponse(sabreResponse: SabrePnrResponseDto) {
        const status = sabreResponse?.CreatePassengerNameRecordRS?.ApplicationResults?.status;
        if (status !== 'Complete') {
            return {
                status: 'Failed',
                message: sabreResponse.CreatePassengerNameRecordRS.ApplicationResults.Warning,
            };
        } else {
            const itinerary = sabreResponse.CreatePassengerNameRecordRS.TravelItineraryRead.TravelItinerary;
            const itineraryInfo = itinerary.ItineraryInfo;
            const itineraryId = itinerary.ItineraryRef.ID;
            const reservationItems: itemDto[] = itineraryInfo.ReservationItems.Item || [];
            const flightDetails = reservationItems.flatMap((item: itemDto) => {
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
                    arrivalDateTime: seg?.ArrivalDateTime || air?.ArrivalDateTime || 'Unknown',
                    cabinClass: seg?.Cabin?.Name || air?.Cabin?.name || 'Unknown',
                    aircraft: seg?.Equipment?.AirEquipType || air?.EquipmentType || 'Unknown',
                    distance: seg?.AirMilesFlown || air?.AirMilesFlown || 0,
                    duration: air?.ElapsedTime || `${air?.ElapsedTime} mins` || 'Unknown',
                    mealCode: seg?.Meal?.[0]?.Code || air?.MealCode?.[0] || 'Unknown',
                }));
            });
            const baggageProvisions =
                sabreResponse?.CreatePassengerNameRecordRS?.AirPrice?.[0]?.PriceQuote?.MiscInformation
                    ?.HeaderInformation?.[0]?.Text || [];

            return {
                data: sabreResponse.CreatePassengerNameRecordRS,
                pnrId: itineraryId,
                segment: flightDetails,
                baggageDetails: baggageProvisions,
            };
        }
    }
}
