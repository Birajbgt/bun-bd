export type Schedule = {
    airport: string;
    city: string;
    country: string;
    date: string;
    time: string;
    terminal: string;
};

export type Segment = {
    departure: Schedule;
    arrival: Schedule;
};

export type ContactDetails = {
    email: string;
    name: string;
    phone: string;
};

export type IssuerDetails = {
    issuerType: 'user' | 'agent';
    agency: {
        logo: string;
        name: string;
        id: string;
        address: string;
        email: string;
        contact: string;
    };
};

export type PdfTicket = {
    eticketNumber: string;
    passengerName: string;
    pnrId: string;
    airlinePnr: string;
    status: string;
    duration: number;
    distance: number;
    cabinCode: string;
    baggage: {
        checkin: string;
        cabin: string;
    };
    meals: string;
    aircraft: string;
    segments: Segment[];
    airline: {
        name: string;
        code: string;
    };
    contactDetails: ContactDetails;
    issuer: IssuerDetails;
};

export function getFullName({
    firstName,
    middleName,
    lastName,
}: {
    firstName?: string;
    middleName?: string | null;
    lastName?: string;
}) {
    return [firstName, middleName, lastName].filter(Boolean).join(' ');
}

export function formatTicketDetails(data: any | undefined): PdfTicket[] | undefined {
    const pnrList = Array.isArray(data) ? data : data?.data;
    const pnr = pnrList?.[0];
    if (!pnr) return;

    const {
        flights,
        baggageDetails,
        status,
        passengers,
        tickets,
        contactDetails: contact,
        creator,
        pnrNumber,
        airlinePnrNumber,
    } = pnr;

    if (!tickets?.length || !passengers?.length) return;

    let totalDuration = 0;
    let totalDistance = 0;

    const firstFlight = flights[0];
    const lastFlight = flights.at(-1);

    const departureDate = firstFlight ? String(firstFlight.departureTime ?? '') : '';
    const arrivalDate = lastFlight ? String(lastFlight.arrivalTime ?? '') : '';

    const airline = {
        name: firstFlight?.airline || '',
        code: firstFlight?.airline || '',
    };

    const baggageDetail = Object.values(baggageDetails || {})[0] as
        | {
              checkInBaggage: string;
              cabinBaggage: string;
          }
        | undefined;

    const baggage = {
        checkin: baggageDetail?.checkInBaggage || 'N/A',
        cabin: baggageDetail?.cabinBaggage || 'N/A',
    };

    const cabinCode = firstFlight?.cabinClass || 'N/A';
    const meals = firstFlight?.mealCode || 'N/A';
    const aircraft = [firstFlight?.aircraftType, firstFlight?.airline].filter(Boolean).join('-');

    const segments = flights.map((flight) => {
        const [flightDuration] = flight.duration.split(' ');
        totalDuration += Number(flightDuration || 0);
        totalDistance += Number(flight.distance || 0);

        const departure: Schedule = {
            airport: flight.departureAirport || '',
            city: flight.departureAirport || '',
            country: flight.departureAirport || '',
            date: String(flight.departureTime || ''),
            time: String(flight.departureTime || ''),
            terminal: flight.departureTerminal || '',
        };

        const arrival: Schedule = {
            airport: flight.arrivalAirport || '',
            city: flight.arrivalAirport || '',
            country: flight.arrivalAirport || '',
            date: String(flight.arrivalTime || ''),
            time: String(flight.arrivalTime || ''),
            terminal: flight.arrivalTerminal || '',
        };

        return { departure, arrival };
    });

    const contactDetails: ContactDetails = {
        email: contact?.email || '',
        name: getFullName({
            firstName: contact?.firstName,
            middleName: contact?.middleName,
            lastName: contact?.lastName,
        }),
        phone: contact?.phone || '',
    };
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

    const formattedTickets: PdfTicket[] = tickets
        .map((ticket, index) => {
            const passenger = passengers[index];
            if (!passenger) return;

            const passengerName = getFullName({
                firstName: ticket.firstName,
                middleName: ticket.middleName,
                lastName: ticket.lastName,
            });

            return {
                airline,
                duration: totalDuration,
                cabinCode,
                status,
                segments,
                passengerName,
                eticketNumber: ticket.ticketNumber,
                baggage,
                distance: totalDistance,
                pnrId: pnrNumber,
                airlinePnr: airlinePnrNumber,
                meals,
                aircraft,
                contactDetails,
                issuer,
            } as PdfTicket;
        })
        .filter((t): t is PdfTicket => !!t);
    return formattedTickets;
}
