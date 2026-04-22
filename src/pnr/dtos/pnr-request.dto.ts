import { CreatePnrInput } from '@/pnr/pnr.schema';
import { DateUtil } from '@/common/utils/date-format.util';
import { BadRequestException } from '@nestjs/common';
import { PassengerType } from '@/common/enum/pnr.enum';
import { AppConfigService } from '@/common/service/appConfig.service';
import { getPassengerTitle } from '@/common/utils/passenger.util';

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
    MiddleName?: string;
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
    MiddleName?: string;
    Surname: string;
    DateOfBirth: string;
    Gender: string;
}
interface VendorPrefs {
    Airline: {
        Hosted: boolean;
    };
}
interface SecureFlight {
    SegmentNumber: string;
    PersonName: SecureFlightPersonName;
    VendorPrefs: VendorPrefs;
}

interface SpecialReqDetails {
    AddRemark: { RemarkInfo: { FOP_Remark: { Type: string }[] } };
    SpecialService: {
        SpecialServiceInfo: {
            AdvancePassenger: {
                SegmentNumber: string;
                PersonName: SecureFlightPersonName;
                Document: {
                    Type: string;
                    Number: string;
                    ExpirationDate: string;
                    IssueCountry: string;
                    NationalityCountry: string;
                };
                VendorPrefs: VendorPrefs;
            }[];
            SecureFlight: SecureFlight[];
            Service: Service[];
        };
    };
}

interface Service {
    SegmentNumber: string;
    SSR_Code: string;
    PersonName: { NameNumber: string };
    Text?: string;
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
    targetCity: string;

    constructor(
        input: CreatePnrInput,
        private readonly appConfig: AppConfigService
    ) {
        this.input = input;
        this.targetCity = this.appConfig.targetCity;
        const adults = input.passengers.filter((p) => p.passengerType === PassengerType.ADT);
        const children = input.passengers.filter((p) => p.passengerType === PassengerType.CNN);
        const infants = input.passengers.filter((p) => p.passengerType === PassengerType.INF);
        const labour = input.passengers.filter((p) => p.passengerType === PassengerType.LBR);
        const student = input.passengers.filter((p) => p.passengerType === PassengerType.STU);

        const adultEquivalents = [...adults, ...labour, ...student];

        if (infants.length > adultEquivalents.length) {
            throw new BadRequestException('The number of infants cannot exceed the number of adults.');
        }

        const infantToAdultMap = new Map();
        infants.forEach((infant, index) => {
            if (adultEquivalents[index]) {
                const adultIndex = input.passengers.findIndex((p) => p === adultEquivalents[index]);
                infantToAdultMap.set(infant, `${adultIndex + 1}.1`);
            }
        });

        const passengerInfo = input.passengers.map((passenger, index) => {
            const title = getPassengerTitle(passenger.passengerType, passenger.gender);
            const nameNumber = `${index + 1}.1`;

            let nameReference = '';
            let infantFlag = {};
            if (passenger.passengerType === PassengerType.INF) {
                nameReference = `I${DateUtil.calculateMonths(passenger.dob)}`;
                infantFlag = { Infant: true };
            } else if (passenger.passengerType === PassengerType.CNN) {
                nameReference = `C${DateUtil.calculateAge(passenger.dob)}`;
            }
            return {
                NameNumber: nameNumber,
                ...(nameReference ? { NameReference: nameReference } : {}),
                ...infantFlag,
                PassengerType: passenger.passengerType,
                GivenName: `${passenger.firstName.toUpperCase()} ${title}`,
                Surname: passenger.lastName.toUpperCase(),
            };
        });
        const flightSegments = input.segments.map((segment) => ({
            DepartureDateTime: DateUtil.stripTimezone(segment.departureDateTime),
            FlightNumber: segment.flightNumber,
            NumberInParty: `${adultEquivalents.length + children.length}`,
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

        const secureFlightInfo = input.passengers.map((passenger, index) => {
            const nameNumber =
                passenger.passengerType === PassengerType.INF
                    ? infantToAdultMap.get(passenger) || ''
                    : `${index + 1}.1`;

            const formattedGender =
                passenger.passengerType === PassengerType.INF ? `${passenger.gender}I` : passenger.gender;

            const title = getPassengerTitle(passenger.passengerType, passenger.gender);

            return {
                SegmentNumber: 'A',
                PersonName: {
                    NameNumber: nameNumber,
                    GivenName: `${passenger.firstName.toUpperCase()} ${title}`,
                    Surname: passenger.lastName.toUpperCase(),
                    Gender: formattedGender,
                    DateOfBirth: passenger.dob,
                },
                VendorPrefs: {
                    Airline: {
                        Hosted: false,
                    },
                },
            };
        });
        const advancePassenger = input.passengers
            .filter((passenger) => passenger.passengerType !== PassengerType.INF)
            .map((passenger, index) => {
                const nameNumber =
                    passenger.passengerType === PassengerType.INF ? infantToAdultMap.get(passenger) : `${index + 1}.1`;

                return {
                    SegmentNumber: 'A',
                    PersonName: {
                        NameNumber: nameNumber,
                        GivenName: passenger.firstName,
                        Surname: passenger.lastName,
                        Gender: passenger.gender,
                        DateOfBirth: passenger.dob,
                        ...(passenger.passengerType === PassengerType.INF && { LapChild: true }),
                    },
                    Document: {
                        Type: 'P',
                        Number: passenger.passportNumber,
                        ExpirationDate: passenger.passportExpiry,
                        IssueCountry: passenger.nationality,
                        NationalityCountry: passenger.nationality,
                    },
                    VendorPrefs: {
                        Airline: { Hosted: false },
                    },
                };
            });

        const serviceInfo: Service[] = [];
        const email = input.contactPerson?.email?.replace('@', '//');

        if (input.contactPerson?.phone && input.contactPerson?.email) {
            serviceInfo.push(
                {
                    SegmentNumber: 'A',
                    SSR_Code: 'CTCM',
                    PersonName: { NameNumber: '1.1' },
                    Text: `${input.contactPerson.phone}`,
                },
                {
                    SegmentNumber: 'A',
                    SSR_Code: 'CTCE',
                    PersonName: { NameNumber: '1.1' },
                    Text: email,
                }
            );
        }

        const extraServiceInfo = input.passengers
            .filter(
                (passenger) =>
                    passenger.passengerType === PassengerType.CNN || passenger.passengerType === PassengerType.INF
            )
            .map((passenger, index) => {
                let nameNumber: string | null = null;

                if (passenger.passengerType === PassengerType.INF) {
                    nameNumber = infantToAdultMap.get(passenger);
                    if (!nameNumber) {
                        console.error(`Failed to map Infant to Adult for passenger at index ${index}`);
                    }
                } else if (passenger.passengerType === PassengerType.CNN) {
                    const childPassengerInfo = passengerInfo.find(
                        (info) => info.NameReference === `C${DateUtil.calculateAge(passenger.dob)}`
                    );
                    nameNumber = childPassengerInfo ? childPassengerInfo.NameNumber : null;
                    if (!childPassengerInfo) {
                        console.error(`No matching childPassengerInfo for passenger at index ${index}`);
                    }
                }

                if (!nameNumber) {
                    throw new Error(`NameNumber is missing for passenger at index ${index}`);
                }

                const entry: any = {
                    PersonName: { NameNumber: nameNumber },
                    VendorPrefs: { Airline: { Hosted: false } },
                    SSR_Code: passenger.passengerType === PassengerType.CNN ? 'CHLD' : 'INFT',
                };

                if (passenger.passengerType === PassengerType.INF) {
                    const dobFormatted = new Date(passenger.dob)
                        .toLocaleDateString('en-GB', {
                            day: '2-digit',
                            month: 'short',
                            year: '2-digit',
                        })
                        .toUpperCase()
                        .replace(/ /g, '')
                        .replace(',', '')
                        .replace('SEPT', 'SEP');
                    entry.Text = `${passenger.lastName}/${passenger.firstName}/${dobFormatted}`;
                }

                return entry;
            });

        serviceInfo.push(...extraServiceInfo);

        this.requestBody = {
            CreatePassengerNameRecordRQ: {
                version: '2.5.0',
                targetCity: this.targetCity,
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
                            AdvancePassenger: advancePassenger,
                            SecureFlight: secureFlightInfo,
                            Service: serviceInfo,
                        },
                    },
                },
                PostProcessing: {
                    EndTransaction: { Source: { ReceivedFrom: 'Go travel' } },
                    RedisplayReservation: { waitInterval: 100 },
                },
            },
        };
    }
}
