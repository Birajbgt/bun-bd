import { RevalidateDto } from '@/lowfaresearch/lfs.schema';
import { Injectable } from '@nestjs/common';
import { DateUtil } from '@/common/utils/date-format.util';

@Injectable()
export class RevalidateBuilder {
    static getRevalidateRequestBody(input: RevalidateDto) {
        const { query, seatRequested, adults, children, infants } = input;

        if (!Array.isArray(query) || query.length === 0) {
            throw new Error("Query is invalid or empty.");
        }

        const sharedData = {
            OTA_AirLowFareSearchRQ: {
                Version: "4.3.0",
                TravelPreferences: {
                    TPA_Extensions: {
                        VerificationItinCallLogic: {
                            Value: "B",
                        },
                    },
                },
                TravelerInfoSummary: {
                    SeatsRequested: [seatRequested],
                    PriceRequestInformation: {
                        TPA_Extensions: {
                            BrandedFareIndicators: {
                                MultipleBrandedFares: true,
                                ReturnBrandAncillaries: true,
                            },
                        },
                    },
                    AirTravelerAvail: [
                        {
                            PassengerTypeQuantity: [
                                adults > 0 && { Code: "ADT", Quantity: adults },
                                children > 0 && { Code: "CNN", Quantity: children },
                                infants > 0 && { Code: "INF", Quantity: infants },
                            ].filter(Boolean),
                        },
                    ],
                },
                POS: {
                    Source: [
                        {
                            PseudoCityCode: "TZ9J",
                            RequestorID: {
                                Type: "1",
                                ID: "1",
                                CompanyName: {
                                    Code: "TN",
                                },
                            },
                        },
                    ],
                },
                TPA_Extensions: {
                    IntelliSellTransaction: {
                        RequestType: {
                            Name: "50ITINS",
                        },
                    },
                },
            },
        };

        // Create OriginDestinationInformation array
        const originDestinationInformation = query.map((itinerary, index) => {
            const {
                departureDateTime,
                arrivalDateTime,
                originLocation,
                destinationLocation,
                operationAirline,
                marketingAirline,
                flightNumber,
            } = itinerary;

            // Basic validation
            if (!originLocation) throw new Error("Missing required field: originLocation");
            if (!destinationLocation) throw new Error("Missing required field: destinationLocation");
            if (!flightNumber) throw new Error("Missing required field: flightNumber");
            if (!marketingAirline) throw new Error("Missing required field: marketingAirline");

            const strippedDeparture = DateUtil.stripTimezone(departureDateTime);
            const strippedArrival = DateUtil.stripTimezone(arrivalDateTime);
            return {
                RPH: (index + 1).toString(),
                DepartureDateTime: strippedDeparture,
                OriginLocation: {
                    LocationCode: originLocation,
                },
                DestinationLocation: {
                    LocationCode: destinationLocation,
                },
                TPA_Extensions: {
                    SegmentType: {
                        Code: "O",
                    },
                    Flight: [
                        {
                            Number: flightNumber,
                            DepartureDateTime: strippedDeparture,
                            ArrivalDateTime: strippedArrival,
                            Type: "A",
                            ClassOfService: "V",
                            OriginLocation: {
                                LocationCode: originLocation,
                            },
                            DestinationLocation: {
                                LocationCode: destinationLocation,
                            },
                            Airline: {
                                Operating: operationAirline,
                                Marketing: marketingAirline,
                            },
                        },
                    ],
                },
            };
        });

        // Final merge
        return {
            ...sharedData,
            OTA_AirLowFareSearchRQ: {
                ...sharedData.OTA_AirLowFareSearchRQ,
                OriginDestinationInformation: originDestinationInformation,
            },
        };
    }
}
