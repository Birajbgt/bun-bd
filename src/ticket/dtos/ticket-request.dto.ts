import { Ticket } from '@/ticket/ticket.schema';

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

    constructor(input: Ticket) {
        this.input = input;
        // static record and commission need to change
        const dynamicRecords: DynamicRecord[] = [{ Number: 1 }];
        const commission = 0;
        this.requestBody = {
            AirTicketRQ: {
                version: '1.3.0',
                targetCity: 'TZ9J',
                DesignatePrinter: {
                    Printers: {
                        Hardcopy: {
                            LNIATA: 'AB0598',
                        },
                        InvoiceItinerary: {
                            LNIATA: 'AB0598',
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
                            ReceivedFrom: 'CERT',
                        },
                    },
                },
            },
        };
    }
}
