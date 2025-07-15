
import { Injectable } from '@nestjs/common';
import { BfmRequestInput } from '@/bfm/bfm.schema';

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

    static normalizeResponse(
        sabreResponse: any,
        input: BfmRequestInput
    ): {
        version: string;
        messages: any;
        statistics: number;
        LegDescription: { DepartureDate: string; DepartureLocation: string; ArrivalLocation: string };
        sortedItineraries: any[];
    } {
        const data = sabreResponse || {};

        // Extract leg description from the first itinerary if available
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
            version: data.version || '',
            messages: data.messages || {},
            statistics: data.messages?.statistics?.itineraryCount || 0,
            LegDescription: this.getLegDescriptionFromInput(input),
            sortedItineraries: data.messages?.itineraryGroups?.[0]?.itineraries || [],
        };
    }
}
