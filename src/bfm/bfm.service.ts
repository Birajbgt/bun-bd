import { Injectable } from '@nestjs/common';
import axios from 'axios';

import { SabreUtils } from '@/common/utils/sabre.util';
import { BfmSearchInput } from '@/bfm/input/bfm-search.input';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class BmfService {
    private readonly restURL;

    constructor(
        private readonly tokenService: SabreUtils,
        private configService: ConfigService
    ) {
        const sabrerestapiurl =
            this.configService.get<'string'>('SABRE_REST_API_URL');
        if (!sabrerestapiurl) {
            throw new Error('Failed to get SABRE_REST_API_URL from env');
        }
        this.restURL = sabrerestapiurl;
    }

    async searchFlights(input: BfmSearchInput): Promise<any> {
        const token = await this.tokenService.getRestToken();
        if (!token) throw new Error('Sabre token missing');

        const requestBody = {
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
                OriginDestinationInformation: [
                    {
                        RPH: '1',
                        DepartureDateTime: input.departureDate,
                        OriginLocation: { LocationCode: input.origin },
                        DestinationLocation: {
                            LocationCode: input.destination,
                        },
                        TPA_Extensions: {
                            ConnectionTime: {
                                Max: 1440,
                                Min: 60,
                            },
                        },
                    },
                ],
                TravelPreferences: {
                    CabinPref: [
                        {
                            Cabin: input.cabin,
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
                    SeatsRequested: [input.passengers],
                    AirTravelerAvail: [
                        {
                            PassengerTypeQuantity: [
                                { Code: 'ADT', Quantity: input.passengers },
                            ],
                        },
                    ],
                    PriceRequestInformation: {
                        CurrencyCode: 'NPR',
                        TPA_Extensions: {
                            PassengerStatus: {
                                Type: 'N',
                                CountryCode: 'NP',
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
        console.log(requestBody);

        const response = await axios.post(
            `${this.restURL}/v5/offers/shop`,
            requestBody,
            {
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token.accessToken}`,
                },
            }
        );
        return response.data;
    }
}
