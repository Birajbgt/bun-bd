import { formatCurrency } from '@/common/utils/price.util';
import { IssuerDetails } from '@/common/utils/ticket.util';

export interface PdfInvoice {
    transactionId: string;
    email: string;
    bookingDate: number;
    pnrId: string;
    pnrNumber: string;
    tripType: string;
    flightDetails: FlightDetails[];
    passengerDetails: PassengerDetails[];
    issuer: IssuerDetails;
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
    if (!pnr) throw new Error('Invalid PNR data');
    const creator = pnr.creator;
    const issuer: IssuerDetails = creator?.agencyId
        ? {
              issuerType: 'agent',
              agency: {
                  id: creator.agencyId,
                  logo: creator.agencyLogo || '',
                  name: creator.agencyName || '',
                  contact: creator.agencyContact || '',
                  address: creator.agencyAddress || '',
                  email: creator.agencyEmail || '',
              },
          }
        : {
              issuerType: 'user',
              agency: {
                  id: 'static',
                  logo: 'https://minio.gotravelpartner.com.au/uploads/2025-12-02/019ade61-c756-73d9-afb6-a905c4e36d30.webp',
                  name: 'GoTravel Partner',
                  contact: '+9779865391429',
                  address: 'Bhaktapur',
                  email: 'info@gotravelpartner.com',
              },
          };

    return {
        transactionId,

        email: pnr?.contactDetails?.email || '',
        bookingDate: Number(pnr?.createdAt) || Date.now(),
        pnrId: pnr.id,
        pnrNumber: pnr.pnrNumber,
        tripType: pnr.tripType,
        flightDetails: (pnr.flights || []).map((f: any) => ({
            airline: f.airlineName,
            source: f.departureAirport,
            destination: f.arrivalAirport,
            flightNumber: `${f.airline}${f.flightNumber}`,
            departureTime: Number(f.departureTime),
            arrivalTime: Number(f.arrivalTime),
            distance: f.distance,
            duration: f.duration,
        })),
        passengerDetails: formatPassengersWithFare(pnr),
        issuer
    };
}
function formatPassengersWithFare(pnr: any) {
    const taxInfo = pnr?.taxes?.[0]?.taxDetails;

    const taxes = Number(taxInfo?.TotalFare?.Taxes?.Tax?.Amount || 0);
    const totalFare =
        Number(taxInfo?.calculations?.perPassengerTotalWithMarkup) || Number(taxInfo?.TotalFare?.TotalFare?.Amount);
    const baseFare = totalFare - taxes;

    return (pnr.passengers || []).map((p: any) => {
        const matchingTicket = (pnr.tickets || []).find(
            (t: any) =>
                t.firstName?.toLowerCase() === p.firstName?.toLowerCase() &&
                t.lastName?.toLowerCase() === p.lastName?.toLowerCase()
        );
        const currency = pnr?.price?.currency || 'NPR';

        return {
            ticketId: matchingTicket?.ticketNumber || '',

            firstName: p.firstName,
            middleName: p.middleName,
            lastName: p.lastName,
            passengerType: p.passengerType,
            passportNumber: p.passportNumber,

            fareDetails: {
                baseFare: formatCurrency(baseFare, currency),
                taxes: formatCurrency(taxes, currency),
                totalFare: formatCurrency(totalFare, currency),
                currency: pnr?.price?.currency || currency,
            },
        };
    });
}
