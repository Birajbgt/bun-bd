export interface PdfInvoice {
    transactionId: string;
    email: string;
    bookingDate: number;
    pnrId: string;
    pnrNumber: string;
    tripType: string;
    flightDetails: FlightDetails[];
    passengerDetails: PassengerDetails[];
}

export interface FlightDetails {
    airline: string;
    source: string;
    destination: string;
    flightNumber: string;
    departureTime: number;
    arrivalTime: number;
    distance: string;
    duration: string;
}

export interface PassengerDetails {
    ticketId: string;
    firstName: string;
    middleName: string;
    lastName: string;
    passengerType: string;
    passportNumber: string;
    fareDetails: FareDetails;
}

export interface FareDetails {
    baseFare: number;
    taxes: number;
    totalFare: number;
    currency: string;
}

export function formatInvoiceDetail(pnr: any, transactionId: string): PdfInvoice {
    if (!pnr) throw new Error('Invalid PNR');

    return {
        transactionId: transactionId,

        email: pnr.email,
        bookingDate: pnr.bookingDate,
        pnrId: pnr.pnrId,
        pnrNumber: pnr.pnrNumber || pnr.pnrId,
        tripType: pnr.tripType,

        // ✈ FLIGHT DETAILS
        flightDetails: (pnr.flights || []).map((f: any) => ({
            airline: f.airline,
            source: f.source,
            sourceTerminal: f.sourceTerminal,
            destination: f.destination,
            destinationTerminal: f.destinationTerminal,
            flightNumber: f.flightNumber,
            departureTime: f.departure,
            arrivalTime: f.arrival,
            distance: f.distance,
            duration: f.duration,
            cabinBaggage: f.cabinBaggage,
            checkInBaggage: f.checkInBaggage,
            cabin: f.cabin,
        })),

        passengerDetails: formatPassengersWithFare(pnr),
    };
}

function formatPassengersWithFare(pnr: any) {
    return (pnr.passengers || []).map((p: any) => {
        const taxRecord = (pnr.taxes || []).find((t: any) => t.pnrId === p.pnrId);
        const taxData = taxRecord?.taxDetails || {};

        const baseFare = Number(taxData?.TotalFare?.BaseFare?.Amount || 0);
        const taxes = Number(taxData?.TotalFare?.Taxes?.Tax?.Amount || 0);

        const totalFare =
            Number(taxData?.calculations?.perPassengerTotalWithMarkup) ||
            Number(taxData?.TotalFare?.TotalFare?.Amount) ||
            baseFare + taxes;

        return {
            ticketId: p.ticketId,
            firstName: p.firstName,
            middleName: p.middleName,
            lastName: p.lastName,
            passportNumber: p.passportNumber,
            fareDetails: {
                baseFare,
                taxes,
                totalFare,
                currency: pnr.currency || 'NPR',
            },
        };
    });
}
