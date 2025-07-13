// import { BfmSearchInput } from '@/bargainFinderMax/input/bfm-search.input';
//
// export class RequestDto {
//     input: BfmSearchInput;
//     currency: string;
//     classMapping: Record<'Economy' | 'Business', string>;
//     travelClass: string;
//     seatRequested: number;
//     requestBody: any;
//
//     constructor(input: BfmSearchInput) {
//         this.input = input;
//         this.classMapping = {
//             Economy: 'Y',
//             Business: 'C',
//         };
//         this.currency =
//             this.input.countryCode === 'NP' || this.input.countryCode === 'IN'
//                 ? 'NPR'
//                 : 'USD';
//         this.travelClass = this.input.cabin || 'Economy';
//         this.seatRequested =
//             this.input.adult + this.input.children + this.input.children || 1;
//         const OriginDestinationInformation = this.input.segments.map(
//             (segment, index) => ({
//                 RPH: (index + 1).toString(),
//                 DepartureDateTime: segment.departureDate,
//                 OriginLocation: {
//                     LocationCode: segment.origin,
//                 },
//                 DestinationLocation: {
//                     LocationCode: segment.destination,
//                 },
//                 TPA_Extensions: {
//                     ConnectionTime: {
//                         Max: 1440,
//                         Min: 60,
//                     },
//                 },
//             })
//         );
//
//         this.requestBody = {
//             OTA_AirLowFareSearchRQ: {
//                 Version: '5',
//                 ResponseType: 'OTA',
//                 POS: {
//                     Source: [
//                         {
//                             PseudoCityCode: 'TZ9J',
//                             RequestorID: {
//                                 Type: '1',
//                                 ID: '1',
//                                 CompanyName: {
//                                     Code: 'TN',
//                                     content: 'TN',
//                                 },
//                             },
//                         },
//                     ],
//                 },
//                 AvailableFlightsOnly: true,
//                 OriginDestinationInformation,
//                 TravelPreferences: {
//                     CabinPref: [
//                         {
//                             Cabin: this.classMapping[this.travelClass] || 'Y',
//                             PreferLevel: 'Preferred',
//                         },
//                     ],
//                     TPA_Extensions: {
//                         KeepSameCabin: {
//                             Enabled: true,
//                         },
//                         DataSources: {
//                             NDC: 'Disable',
//                             ATPCO: 'Enable',
//                             LCC: 'Disable',
//                         },
//                     },
//                     Baggage: {
//                         RequestType: 'A',
//                         CarryOnInfo: true,
//                         Description: true,
//                         FreePieceRequired: true,
//                     },
//                 },
//                 TravelerInfoSummary: {
//                     SeatsRequested: [this.seatRequested],
//                     AirTravelerAvail: [
//                         {
//                             PassengerTypeQuantity: [],
//                         },
//                     ],
//                     PriceRequestInformation: {
//                         CurrencyCode: this.currency,
//                         TPA_Extensions: {
//                             PassengerStatus: {
//                                 Type: 'N',
//                                 CountryCode: this.input.countryCode,
//                             },
//                             BrandedFareIndicators: {
//                                 SingleBrandedFare: false,
//                                 MultipleBrandedFares: false,
//                                 ReturnBrandAncillaries: false,
//                             },
//                         },
//                     },
//                 },
//                 TPA_Extensions: {
//                     IntelliSellTransaction: {
//                         RequestType: {
//                             Name: '100ITINS',
//                         },
//                     },
//                 },
//             },
//         };
//
//         const childrenCount = Number(this.input.children || 0);
//         const infantCount = Number(this.input.infant || 0);
//         const adultCount = Number(this.input.adult || 0);
//
//         const ptq =
//             this.requestBody.OTA_AirLowFareSearchRQ.TravelerInfoSummary
//                 .AirTravelerAvail[0].PassengerTypeQuantity;
//
//         if (adultCount > 0) {
//             ptq.push({ Quantity: adultCount, Code: 'ADT' });
//         }
//         if (childrenCount > 0) {
//             ptq.push({ Quantity: childrenCount, Code: 'CNN' });
//         }
//         if (infantCount > 0) {
//             ptq.push({ Quantity: infantCount, Code: 'INF' });
//         }
//     }
// }

import { BfmSearchInput } from '@/bargainFinderMax/input/bfm-search.input';

// Passenger Type
interface PassengerTypeQuantity {
    Quantity: number;
    Code: string;
}

// Traveler Info
interface AirTravelerAvail {
    PassengerTypeQuantity: PassengerTypeQuantity[];
}

interface TravelerInfoSummary {
    SeatsRequested: number[];
    AirTravelerAvail: AirTravelerAvail[];
    PriceRequestInformation: {
        CurrencyCode: string;
        TPA_Extensions: {
            PassengerStatus: {
                Type: string;
                CountryCode: string;
            };
            BrandedFareIndicators: {
                SingleBrandedFare: boolean;
                MultipleBrandedFares: boolean;
                ReturnBrandAncillaries: boolean;
            };
        };
    };
}

// Travel Preferences
interface TravelPreferences {
    CabinPref: {
        Cabin: string;
        PreferLevel: string;
    }[];
    TPA_Extensions: {
        KeepSameCabin: {
            Enabled: boolean;
        };
        DataSources: {
            NDC: string;
            ATPCO: string;
            LCC: string;
        };
    };
    Baggage: {
        RequestType: string;
        CarryOnInfo: boolean;
        Description: boolean;
        FreePieceRequired: boolean;
    };
}

// Origin Destination Info
interface OriginDestinationInformation {
    RPH: string;
    DepartureDateTime: string;
    OriginLocation: {
        LocationCode: string;
    };
    DestinationLocation: {
        LocationCode: string;
    };
    TPA_Extensions: {
        ConnectionTime: {
            Max: number;
            Min: number;
        };
    };
}

// Full OTA Request
interface OTA_AirLowFareSearchRQ {
    Version: string;
    ResponseType: string;
    POS: {
        Source: {
            PseudoCityCode: string;
            RequestorID: {
                Type: string;
                ID: string;
                CompanyName: {
                    Code: string;
                    content: string;
                };
            };
        }[];
    };
    AvailableFlightsOnly: boolean;
    OriginDestinationInformation: OriginDestinationInformation[];
    TravelPreferences: TravelPreferences;
    TravelerInfoSummary: TravelerInfoSummary;
    TPA_Extensions: {
        IntelliSellTransaction: {
            RequestType: {
                Name: string;
            };
        };
    };
}

interface SabreRequestBody {
    OTA_AirLowFareSearchRQ: OTA_AirLowFareSearchRQ;
}

export class RequestDto {
    input: BfmSearchInput;
    currency: string;
    classMapping: Record<'Economy' | 'Business', string>;
    travelClass: string;
    seatRequested: number;
    requestBody: SabreRequestBody;

    constructor(input: BfmSearchInput) {
        this.input = input;

        this.classMapping = {
            Economy: 'Y',
            Business: 'C',
        };

        this.currency =
            this.input.countryCode === 'NP' || this.input.countryCode === 'IN'
                ? 'NPR'
                : 'USD';

        this.travelClass = this.input.cabin || 'Economy';

        const adultCount = Number(this.input.adult || 0);
        const childrenCount = Number(this.input.children || 0);
        const infantCount = Number(this.input.infant || 0);

        this.seatRequested = adultCount + childrenCount + infantCount;

        const OriginDestinationInformation = this.input.segments.map(
            (segment, index) => ({
                RPH: (index + 1).toString(),
                DepartureDateTime: segment.departureDate,
                OriginLocation: {
                    LocationCode: segment.origin,
                },
                DestinationLocation: {
                    LocationCode: segment.destination,
                },
                TPA_Extensions: {
                    ConnectionTime: {
                        Max: 1440,
                        Min: 60,
                    },
                },
            })
        );

        this.requestBody = {
            OTA_AirLowFareSearchRQ: {
                Version: '5',
                ResponseType: 'OTA',
                POS: {
                    Source: [
                        {
                            PseudoCityCode: 'TZ9J',
                            RequestorID: {
                                Type: '1',
                                ID: '1',
                                CompanyName: {
                                    Code: 'TN',
                                    content: 'TN',
                                },
                            },
                        },
                    ],
                },
                AvailableFlightsOnly: true,
                OriginDestinationInformation,
                TravelPreferences: {
                    CabinPref: [
                        {
                            Cabin: this.classMapping[this.travelClass] || 'Y',
                            PreferLevel: 'Preferred',
                        },
                    ],
                    TPA_Extensions: {
                        KeepSameCabin: {
                            Enabled: true,
                        },
                        DataSources: {
                            NDC: 'Disable',
                            ATPCO: 'Enable',
                            LCC: 'Disable',
                        },
                    },
                    Baggage: {
                        RequestType: 'A',
                        CarryOnInfo: true,
                        Description: true,
                        FreePieceRequired: true,
                    },
                },
                TravelerInfoSummary: {
                    SeatsRequested: [this.seatRequested],
                    AirTravelerAvail: [
                        {
                            PassengerTypeQuantity: [],
                        },
                    ],
                    PriceRequestInformation: {
                        CurrencyCode: this.currency,
                        TPA_Extensions: {
                            PassengerStatus: {
                                Type: 'N',
                                CountryCode: this.input.countryCode,
                            },
                            BrandedFareIndicators: {
                                SingleBrandedFare: false,
                                MultipleBrandedFares: false,
                                ReturnBrandAncillaries: false,
                            },
                        },
                    },
                },
                TPA_Extensions: {
                    IntelliSellTransaction: {
                        RequestType: {
                            Name: '100ITINS',
                        },
                    },
                },
            },
        };

        const ptq =
            this.requestBody.OTA_AirLowFareSearchRQ.TravelerInfoSummary
                .AirTravelerAvail[0].PassengerTypeQuantity;

        if (adultCount > 0) {
            ptq.push({ Quantity: adultCount, Code: 'ADT' });
        }
        if (childrenCount > 0) {
            ptq.push({ Quantity: childrenCount, Code: 'CNN' });
        }
        if (infantCount > 0) {
            ptq.push({ Quantity: infantCount, Code: 'INF' });
        }
    }
}
