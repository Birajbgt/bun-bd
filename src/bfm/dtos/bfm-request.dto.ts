import { BfmRequestInput } from '@/bfm/bfm.schema';
import { DateUtil } from '@/common/utils/date-format.util';
import { PassengerTypeQuantity } from '@/common/dto/bfm.dto';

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
    input: BfmRequestInput;
    currency: string;
    classMapping: Record<'Economy' | 'Business' | 'PremiumEconomy' | 'FirstClass', string>;
    travelClass: string;
    seatRequested: number;
    requestBody: SabreRequestBody;

    constructor(input: BfmRequestInput) {
        this.input = input;

        this.classMapping = {
            Economy: 'Y',
            Business: 'C',
            PremiumEconomy: 'S',
            FirstClass: 'F',
        };

        this.currency = this.input.countryCode === 'NP' || this.input.countryCode === 'IN' ? 'NPR' : 'USD';

        this.travelClass = this.input.cabin || 'Y';

        const adultCount = Number(this.input.adult || 0);
        const childrenCount = Number(this.input.children || 0);
        const infantCount = Number(this.input.infant || 0);
        const labourCount = Number(this.input.labour || 0);
        const studentCount = Number(this.input.student || 0);

        this.seatRequested = adultCount + childrenCount + infantCount + labourCount + studentCount;

        const OriginDestinationInformation = this.input.segments.map((segment, index) => ({
            RPH: (index + 1).toString(),
            DepartureDateTime: DateUtil.stripTimezone(segment.departureDate),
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
        }));

        this.requestBody = {
            OTA_AirLowFareSearchRQ: {
                Version: '5',
                ResponseType: 'OTA',
                POS: {
                    Source: [
                        {
                            PseudoCityCode: '35SL',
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
            this.requestBody.OTA_AirLowFareSearchRQ.TravelerInfoSummary.AirTravelerAvail[0].PassengerTypeQuantity;

        if (adultCount > 0) {
            ptq.push({ Quantity: adultCount, Code: 'ADT' });
        }
        if (childrenCount > 0) {
            ptq.push({ Quantity: childrenCount, Code: 'CNN' });
        }
        if (infantCount > 0) {
            ptq.push({ Quantity: infantCount, Code: 'INF' });
        }
        if (labourCount > 0) {
            ptq.push({ Quantity: labourCount, Code: 'LBR' });
        }
        if (studentCount > 0) {
            ptq.push({ Quantity: studentCount, Code: 'STU' });
        }
    }
}
