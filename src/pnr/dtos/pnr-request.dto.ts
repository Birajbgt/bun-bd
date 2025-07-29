import { CreatePnrInput } from '@/pnr/pnr.schema';
import { DateUtil } from '@/common/utils/date-format.util';

interface PriceComparison {
    AmountSpecified: number;
    AcceptablePriceIncrease: {
        HaltOnNonAcceptablePrice: boolean;
        Amount: number;
    };
}
interface PassengerTypeQuantity {
    Quantity: string;
    Code: string;
}
interface PricingQualifiers {
    NameSelect: { NameNumber: string }[];
    PassengerStatus: string;
    PassengerType: PassengerTypeQuantity[];
}

interface OptionalQualifiers {
    PricingQualifiers: PricingQualifiers;
}

interface PriceRequestInformation {
    Retain: boolean;
    OptionalQualifiers: OptionalQualifiers;
}

interface FlightSegment {
    DepartureDateTime: string;
    FlightNumber: string;
    NumberInParty: string;
    ResBookDesigCode: string;
    Status: string;
    DestinationLocation: { LocationCode: string };
    MarketingAirline: { Code: string; FlightNumber: string };
    MarriageGrp: string;
    OriginLocation: { LocationCode: string };
}

interface PassengerInfo {
    NameNumber: string;
    PassengerType: string;
    GivenName: string;
    Surname: string;
    NameReference?: string;
    Infant?: boolean;
}

interface CustomerInfo {
    ContactNumbers: { ContactNumber: { NameNumber: string; Phone: string; PhoneUseType: string }[] };
    PersonName: PassengerInfo[];
}

interface AgencyInfo {
    Address: {
        AddressLine: string;
        CityName: string;
        CountryCode: string;
        PostalCode: string;
        StateCountyProv: { StateCode: string };
        StreetNmbr: string;
    };
    Ticketing: { TicketType: string };
}

interface TravelItineraryAddInfo {
    AgencyInfo: AgencyInfo;
    CustomerInfo: CustomerInfo;
}

interface AirBook {
    HaltOnStatus: { Code: string }[];
    OriginDestinationInformation: { FlightSegment: FlightSegment[] };
    RedisplayReservation: { NumAttempts: number; WaitInterval: number };
}

interface AirPrice {
    PriceComparison: PriceComparison;
    PriceRequestInformation: PriceRequestInformation;
}

interface SecureFlightPersonName {
    GivenName: string;
    Surname: string;
    DateOfBirth: string;
    Gender: string;
}

interface SpecialReqDetails {
    AddRemark: { RemarkInfo: { FOP_Remark: { Type: string }[] } };
    SpecialService: {
        SpecialServiceInfo: {
            SecureFlight: { PersonName: SecureFlightPersonName }[];
        };
    };
}

interface Source {
    ReceivedFrom: string;
}

interface EndTransaction {
    Source: Source;
}

interface PostProcessing {
    EndTransaction: EndTransaction;
    RedisplayReservation: { waitInterval: number };
}

interface CreatePassengerNameRecordRQ {
    version: string;
    targetCity: string;
    haltOnAirPriceError: boolean;
    TravelItineraryAddInfo: TravelItineraryAddInfo;
    AirBook: AirBook;
    AirPrice: AirPrice[];
    SpecialReqDetails: SpecialReqDetails;
    PostProcessing: PostProcessing;
}

interface PnrRequest {
    CreatePassengerNameRecordRQ: CreatePassengerNameRecordRQ;
}

export class PnrRequestDto {
    input: CreatePnrInput;
    requestBody: PnrRequest;

    constructor(input: CreatePnrInput) {
        this.input = input;

        const passengerInfo = input.passengers.map((passenger, index) => {
            const nameNumber = `${index + 1}.1`;

            let nameReference = '';
            if (passenger.passengerType === 'INF') {
                nameReference = `I${DateUtil.calculateMonths(passenger.dob)}`;
            } else if (passenger.passengerType === 'CNN') {
                nameReference = `C${DateUtil.calculateAge(passenger.dob)}`;
            }
            return {
                NameNumber: nameNumber,
                ...(nameReference ? { NameReference: nameReference } : {}),
                PassengerType: passenger.passengerType,
                GivenName: passenger.firstName,
                Surname: passenger.lastName,
            };
        });

        // const passengerInfo = input.passengers.map((passenger, index) => {
        //     const nameNumber = `${index + 1}.1`;
        //     return {
        //         NameNumber: nameNumber,
        //         ...(passenger.passengerType === 'INF'
        //             ? { NameReference: `I${DateUtil.calculateMonths(passenger.dob)}`, Infant: true }
        //             : {}),
        //         ...(passenger.passengerType === 'CNN'
        //             ? { NameReference: `C${DateUtil.calculateAge(passenger.dob)}` }
        //             : {}),
        //         PassengerType: passenger.passengerType,
        //         GivenName: passenger.firstName,
        //         Surname: passenger.lastName,
        //     };
        // });

        const flightSegments = input.segments.map((segment) => ({
            DepartureDateTime: DateUtil.stripTimezone(segment.departureDateTime),
            FlightNumber: segment.flightNumber,
            NumberInParty: input.passengers.length.toString(),
            ResBookDesigCode: segment.bookingCode,
            Status: 'NN',
            DestinationLocation: { LocationCode: segment.destination },
            MarketingAirline: { Code: segment.marketingAirline, FlightNumber: segment.flightNumber },
            MarriageGrp: 'O',
            OriginLocation: { LocationCode: segment.origin },
        }));

        const passengerTypeCounts = input.passengers.reduce(
            (acc, passenger) => {
                acc[passenger.passengerType] = (acc[passenger.passengerType] || 0) + 1;
                return acc;
            },
            {} as Record<string, number>
        );

        const passengerTypes = Object.keys(passengerTypeCounts).map((type) => ({
            Code: type,
            Quantity: passengerTypeCounts[type].toString(),
        }));

        this.requestBody = {
            CreatePassengerNameRecordRQ: {
                version: '2.5.0',
                targetCity: 'TZ9J',
                haltOnAirPriceError: true,
                TravelItineraryAddInfo: {
                    AgencyInfo: {
                        Address: {
                            AddressLine: 'LINK ASIA TOUR AND TRAVELS',
                            CityName: 'KATHMANDU',
                            CountryCode: 'NP',
                            PostalCode: '44600',
                            StateCountyProv: { StateCode: 'KTM' },
                            StreetNmbr: 'SINAMANGAL, KATHMANDU',
                        },
                        Ticketing: { TicketType: '7TAW' },
                    },
                    CustomerInfo: {
                        ContactNumbers: {
                            ContactNumber: [
                                {
                                    NameNumber: '1.1',
                                    Phone: input.contactPerson.phone,
                                    PhoneUseType: 'H',
                                },
                            ],
                        },
                        PersonName: passengerInfo,
                    },
                },
                AirBook: {
                    HaltOnStatus: [
                        { Code: 'UC' },
                        { Code: 'UN' },
                        { Code: 'HL' },
                        { Code: 'KK' },
                        { Code: 'LL' },
                        { Code: 'NN' },
                        { Code: 'NO' },
                        { Code: 'US' },
                    ],
                    OriginDestinationInformation: { FlightSegment: flightSegments },
                    RedisplayReservation: { NumAttempts: 10, WaitInterval: 300 },
                },
                AirPrice: [
                    {
                        PriceComparison: {
                            AmountSpecified: input.price.amount,
                            AcceptablePriceIncrease: {
                                HaltOnNonAcceptablePrice: true,
                                Amount: 100,
                            },
                        },
                        PriceRequestInformation: {
                            Retain: true,
                            OptionalQualifiers: {
                                PricingQualifiers: {
                                    NameSelect: passengerInfo.map((p) => ({ NameNumber: p.NameNumber })),
                                    PassengerStatus: `NT/${input.passengers[0]?.nationality || 'NP'}`,
                                    PassengerType: passengerTypes,
                                },
                            },
                        },
                    },
                ],
                SpecialReqDetails: {
                    AddRemark: { RemarkInfo: { FOP_Remark: [{ Type: 'CASH' }] } },
                    SpecialService: {
                        SpecialServiceInfo: {
                            SecureFlight: input.passengers.map((passenger) => ({
                                PersonName: {
                                    GivenName: passenger.firstName,
                                    Surname: passenger.lastName,
                                    DateOfBirth: passenger.dob,
                                    Gender: passenger.gender,
                                },
                            })),
                        },
                    },
                },
                PostProcessing: {
                    EndTransaction: { Source: { ReceivedFrom: 'SP TEST' } },
                    RedisplayReservation: { waitInterval: 100 },
                },
            },
        };
    }
}
