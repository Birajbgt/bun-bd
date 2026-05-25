import { Ticket } from '@/ticket/ticket.schema';
import { getCommissionFromPNR } from '@/common/utils/commission.util';
import { DataSource } from 'typeorm';
import { AppConfigService } from '@/common/service/appConfig.service';
import { PnrFlightDetailEntity } from '@/pnr-flight-details/pnr-flight-details.entity';

interface DesignatePrinter {
    Printers: {
        Hardcopy: {
            LNIATA: string;
        };
        InvoiceItinerary: {
            LNIATA: string;
        };
        Ticket: {
            CountryCode: string;
        };
    };
}

interface Pnr {
    ID: string;
}

interface DynamicRecord {
    Number: number;
}

interface Ticketing {
    MiscQualifiers: {
        Commission: {
            Percent: number;
        };
    };
    PricingQualifiers: {
        PriceQuote: [
            {
                Record: DynamicRecord[];
            },
        ];
    };
}

interface PostProcessing {
    EndTransaction: {
        Source: {
            ReceivedFrom: string;
        };
    };
}

interface AirTicketRQ {
    version: string;
    targetCity: string;
    DesignatePrinter: DesignatePrinter;
    Itinerary: Pnr;
    Ticketing: [Ticketing];
    PostProcessing: PostProcessing;
}

interface TicketRequest {
    AirTicketRQ: AirTicketRQ;
}

export class TicketRequestDto {
    input: Ticket;
    requestBody: TicketRequest;
    targetCity: string;

    constructor(
        input: Ticket,
        data: string,
        commission: number,
        private readonly appConfig: AppConfigService
    ) {
        this.input = input;
        this.targetCity = this.appConfig.targetCity;

        const match = data.match(/\(([^)]+)\)/);
        const counts: { [key: string]: number } = {};
        const dynamicRecords: { Number: number }[] = [];

        if (match) {
            const parts = match[1].split(',');
            parts.forEach((part) => {
                const [label, value] = part.split(':').map((s) => s.trim());
                const count = parseInt(value, 10);
                if (count > 0) {
                    counts[label] = count;
                }
            });
        }

        Object.keys(counts).forEach((_, index) => {
            dynamicRecords.push({ Number: index + 1 });
        });
        this.requestBody = {
            AirTicketRQ: {
                version: '1.3.0',
                targetCity: this.targetCity,
                DesignatePrinter: {
                    Printers: {
                        Hardcopy: {
                            LNIATA: 'BC0345',
                        },
                        InvoiceItinerary: {
                            LNIATA: 'BC0345',
                        },
                        Ticket: {
                            CountryCode: 'IN',
                        },
                    },
                },
                Itinerary: {
                    ID: input.PNR_Id,
                },
                Ticketing: [
                    {
                        MiscQualifiers: {
                            Commission: {
                                Percent: commission,
                            },
                        },
                        PricingQualifiers: {
                            PriceQuote: [
                                {
                                    Record: dynamicRecords,
                                },
                            ],
                        },
                    },
                ],
                PostProcessing: {
                    EndTransaction: {
                        Source: {
                            ReceivedFrom: 'gotravelpartner.com',
                        },
                    },
                },
            },
        };
    }
    static async create(
        input: Ticket,
        data: string,
        appConfig: AppConfigService,
        dataSource: DataSource,
        pnrRepository: { checkFlight: (pnrNumber: string) => Promise<PnrFlightDetailEntity[]> }
    ): Promise<TicketRequestDto> {
        const commission = await getCommissionFromPNR(
            input.PNR_Id,
            dataSource,
            pnrRepository // ✅ third argument now supplied
        );
        return new TicketRequestDto(input, data, commission, appConfig);
    }
}
