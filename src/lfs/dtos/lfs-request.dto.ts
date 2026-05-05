import { IsString, IsNotEmpty, IsDateString } from 'class-validator';
import { InputType, Field } from '@nestjs/graphql';
import { RevalidateDto } from '@/lfs/lfs.schema';
import { DateUtil } from '@/common/utils/date-format.util';
import { PassengerTypeQuantity } from '@/common/dto/bfm.dto';

@InputType()
export class FlightItineraryInput {
    @Field({ description: 'Departure date and time in ISO format' })
    @IsNotEmpty()
    @IsDateString()
    departureDateTime: string;

    @Field({ description: 'Arrival date and time in ISO format' })
    @IsNotEmpty()
    @IsDateString()
    arrivalDateTime: string;

    @Field({ description: 'Origin airport code (3 characters)' })
    @IsNotEmpty()
    @IsString()
    originLocation: string;

    @Field({ description: 'Destination airport code (3 characters)' })
    @IsNotEmpty()
    @IsString()
    destinationLocation: string;

    @Field({ description: 'Operating airline code' })
    @IsNotEmpty()
    @IsString()
    operationAirline: string;

    @Field({ description: 'Marketing airline code' })
    @IsNotEmpty()
    @IsString()
    marketingAirline: string;

    @Field({ description: 'Flight number' })
    @IsNotEmpty()
    @IsString()
    flightNumber: string;
}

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
        FlexibleFares: {
            FareParameters: {
                ExcludeRestricted: {
                    Ind: boolean;
                };
                ResTicketing: {
                    Ind: boolean;
                };
                Cabin: {
                    Type: string;
                };
                JumpCabinLogic: {
                    Disabled: boolean;
                };
                KeepSameCabin: {
                    Enabled: boolean;
                };
            }[];
        };
    };
    Baggage: {
        RequestType: string;
        Description: boolean;
        CarryOnInfo: boolean;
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
        Flight: {
            Airline: {
                Marketing: string;
                Operating: string;
            };
            Number: number;
            ClassOfService: string;
            OriginLocation: {
                LocationCode: string;
            };
            DestinationLocation: {
                LocationCode: string;
            };
            DepartureDateTime: string;
            ArrivalDateTime: string;
            Type: string;
        }[];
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
    OriginDestinationInformation: OriginDestinationInformation[];
    TravelPreferences: TravelPreferences;
    TravelerInfoSummary: TravelerInfoSummary;
    TPA_Extensions: {
        IntelliSellTransaction: {
            RequestType: {
                Name: string;
            };
            ServiceTag: {
                Name: string;
            };
        };
    };
}

interface RevalidateRequestBody {
    OTA_AirLowFareSearchRQ: OTA_AirLowFareSearchRQ;
}

export class RevalidateRequestDto {
    input: RevalidateDto;
    currency: string;
    classMapping: Record<'Economy' | 'Business' | 'PremiumEconomy' | 'FirstClass', string>;
    travelClass: string;
    seatRequested: number;
    requestBody: RevalidateRequestBody;

    constructor(input: RevalidateDto) {
        this.input = input;

        this.classMapping = {
            Economy: 'Y',
            Business: 'C',
            PremiumEconomy: 'S',
            FirstClass: 'F',
        };

        this.currency = this.input.countryCode === 'NP' || this.input.countryCode === 'IN' ? 'NPR' : 'USD';

        this.travelClass = this.input.cabinCode || 'Y';

        const adultCount = Number(this.input.adults || 0);
        const childrenCount = Number(this.input.children || 0);
        const infantCount = Number(this.input.infants || 0);
        const labourCount = Number(this.input.labour || 0);
        const studentCount = Number(this.input.student || 0);

        this.seatRequested = adultCount + childrenCount + infantCount;

        const OriginDestinationInformation = this.input.query.map((itinerary, index) => {
            const {
                departureDateTime,
                arrivalDateTime,
                originLocation,
                destinationLocation,
                operationAirline,
                marketingAirline,
                flightNumber,
            } = itinerary;

            if (!originLocation) {
                throw new Error('Missing required fields: originLocation');
            }
            if (!destinationLocation) {
                throw new Error('Missing required fields: destinationLocation');
            }
            if (!flightNumber) {
                throw new Error('Missing required fields: flightNumber');
            }
            if (!marketingAirline) {
                throw new Error('Missing required fields: marketingAirline');
            }
            if (!this.input.bookingCode) {
                throw new Error('Missing required fields: bookingCode');
            }

            return {
                RPH: (index + 1).toString(),
                DepartureDateTime: DateUtil.stripTimezone(departureDateTime),
                OriginLocation: {
                    LocationCode: originLocation,
                },
                DestinationLocation: {
                    LocationCode: destinationLocation,
                },
                TPA_Extensions: {
                    ConnectionTime: {
                        Max: 1440,
                        Min: 60,
                    },
                    Flight: [
                        {
                            Airline: {
                                Marketing: marketingAirline,
                                Operating: operationAirline,
                            },
                            Number: Number(flightNumber),
                            ClassOfService: this.input.bookingCode,
                            OriginLocation: {
                                LocationCode: originLocation,
                            },
                            DestinationLocation: {
                                LocationCode: destinationLocation,
                            },
                            DepartureDateTime: DateUtil.stripTimezone(departureDateTime),
                            ArrivalDateTime: DateUtil.stripTimezone(arrivalDateTime),
                            Type: 'A',
                        },
                    ],
                },
            };
        });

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
                OriginDestinationInformation,
                TravelPreferences: {
                    CabinPref: [
                        {
                            Cabin: this.classMapping[this.travelClass] || 'Y',
                            PreferLevel: 'Preferred',
                        },
                    ],
                    TPA_Extensions: {
                        FlexibleFares: {
                            FareParameters: [
                                {
                                    ExcludeRestricted: {
                                        Ind: true,
                                    },
                                    ResTicketing: {
                                        Ind: true,
                                    },
                                    Cabin: {
                                        Type: this.classMapping[this.travelClass] || 'Y',
                                    },
                                    JumpCabinLogic: {
                                        Disabled: true,
                                    },
                                    KeepSameCabin: {
                                        Enabled: true,
                                    },
                                },
                            ],
                        },
                    },
                    Baggage: {
                        RequestType: 'A',
                        CarryOnInfo: true,
                        Description: true,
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
                            Name: 'REVALIDATE',
                        },
                        ServiceTag: {
                            Name: 'REVALIDATE',
                        },
                    },
                },
            },
        };
        const ptm =
            this.requestBody.OTA_AirLowFareSearchRQ.TravelerInfoSummary.AirTravelerAvail[0].PassengerTypeQuantity;

        if (adultCount > 0) {
            ptm.push({ Quantity: adultCount, Code: 'ADT' });
        }
        if (childrenCount > 0) {
            ptm.push({ Quantity: childrenCount, Code: 'CNN' });
        }
        if (infantCount > 0) {
            ptm.push({ Quantity: infantCount, Code: 'INF' });
        }
        if (labourCount > 0) {
            ptm.push({ Quantity: labourCount, Code: 'LBR' });
        }
        if (studentCount > 0) {
            ptm.push({ Quantity: studentCount, Code: 'STU' });
        }
    }
}
