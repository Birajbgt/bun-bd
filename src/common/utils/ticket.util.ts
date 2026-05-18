export type Schedule = {
    airport: string;
    city: string;
    country: string;
    date: string;
    time: string;
    terminal: string;
    location: string;
};

export type Segment = {
    departure: Schedule;
    arrival: Schedule;
    airline: {
        name: string;
        code: string;
    };
    airlineName: string;
    arrivalDate: string;
    flightNumber: string;
    duration: number;
    baggage: {
        checkin: string;
        cabin: string;
    };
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
    departureDate: string;
    journeyType: 'outbound' | 'return';
    tripType: 'one-way' | 'round-trip';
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

function formatTime(ts: string | number): string {
    if (!ts) return '—';
    return new Date(Number(ts)).toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
        timeZone: 'UTC',
    });
}

function formatDate(ts: string | number): string {
    if (!ts) return '—';
    return new Date(Number(ts)).toLocaleDateString('en-US', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC',
    });
}

function getBaggageForRoute(
    baggageDetails: Record<string, any>,
    from: string,
    to: string
): { checkin: string; cabin: string } {
    const key = `${from}${to}`;
    const detail = baggageDetails?.[key];
    return {
        checkin: detail?.checkInBaggage || 'N/A',
        cabin: detail?.cabinBaggage || 'N/A',
    };
}

export function formatTicketDetails(data: any): PdfTicket[] | undefined {
    let pnr: any;
    if (Array.isArray(data)) {
        pnr = data[0];
    } else if (data?.data) {
        pnr = data.data[0];
    } else {
        pnr = data;
    }
    if (!pnr) return;

    const {
        flights = [],
        baggageDetails = {},
        status,
        passengers = [],
        tickets: pnrTickets = [],
        contactDetails: contact,
        creator,
        pnrNumber,
        airlinePnrNumber,
        tripType,
    } = pnr;

    if (!pnrTickets.length || !passengers.length) return;

    const sortedFlights = [...flights].sort((a: any, b: any) => Number(a.departureTime) - Number(b.departureTime));

    const isRoundTrip = tripType === 'round-trip';
    const midpoint = Math.ceil(sortedFlights.length / 2);
    const outboundFlights: any[] = isRoundTrip ? sortedFlights.slice(0, midpoint) : sortedFlights;
    const returnFlights: any[] = isRoundTrip ? sortedFlights.slice(midpoint) : [];

    function buildSegments(flightList: any[]): {
        segments: Segment[];
        totalDuration: number;
        totalDistance: number;
    } {
        let totalDuration = 0;
        let totalDistance = 0;

        const segments: Segment[] = flightList.map((flight: any) => {
            const [flightDuration] = (flight.duration || '0').split(' ');
            const segDuration = Number(flightDuration || 0);
            totalDuration += segDuration;
            totalDistance += Number(flight.distance || 0);

            const baggage = getBaggageForRoute(
                baggageDetails,
                flight.departureAirport || '',
                flight.arrivalAirport || ''
            );

            const departure: Schedule = {
                airport: flight.departureAirport || '',
                city: flight.departureAirport || '',
                country: flight.departureAirport || '',
                date: formatDate(flight.departureTime),
                time: formatTime(flight.departureTime),
                terminal: flight.departureTerminal || '',
                location: flight.departureAirportName || flight.departureAirport || '',
            };

            const arrival: Schedule = {
                airport: flight.arrivalAirport || '',
                city: flight.arrivalAirport || '',
                country: flight.arrivalAirport || '',
                date: formatDate(flight.arrivalTime),
                time: formatTime(flight.arrivalTime),
                terminal: flight.arrivalTerminal || '',
                location: flight.arrivalAirportName || flight.arrivalAirport || '',
            };

            return {
                departure,
                arrival,
                airline: {
                    name: flight.airlineName || flight.airline || '',
                    code: flight.airline || '',
                },
                airlineName: flight.airlineName || flight.airline || '',
                arrivalDate: formatDate(flight.arrivalTime),
                flightNumber: flight.flightNumber || '',
                duration: segDuration,
                baggage,
            };
        });

        return { segments, totalDuration, totalDistance };
    }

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

    const contactDetails: ContactDetails = {
        email: contact?.email || '',
        name: getFullName({
            firstName: contact?.firstName,
            middleName: contact?.middleName,
            lastName: contact?.lastName,
        }),
        phone: contact?.phone || '',
    };

    const firstOutbound = outboundFlights[0];
    const {
        segments: outSegments,
        totalDuration: outDuration,
        totalDistance: outDistance,
    } = buildSegments(outboundFlights);

    const returnBuilt = isRoundTrip && returnFlights.length > 0 ? buildSegments(returnFlights) : null;
    const firstReturn = returnFlights[0];

    const formattedTickets: PdfTicket[] = passengers.flatMap((passenger: any) => {
        const passengerTickets: any[] = pnrTickets.filter((t: any) => {
            const tFirst = (t.firstName || '')
                .toLowerCase()
                .replace(/\s+(mr|mrs|ms|miss|dr)\.?$/i, '')
                .trim();
            const pFirst = (passenger.firstName || '').toLowerCase().trim();
            return tFirst.includes(pFirst) || pFirst.includes(tFirst);
        });

        const ticketsToUse = passengerTickets.length > 0 ? passengerTickets : passengers.length === 1 ? pnrTickets : [];

        return ticketsToUse.flatMap((ticket: any) => {
            const passengerName = getFullName({
                firstName: ticket.firstName,
                middleName: ticket.middleName,
                lastName: ticket.lastName,
            });

            const base = {
                eticketNumber: ticket.ticketNumber || '',
                passengerName,
                pnrId: pnrNumber || '',
                airlinePnr: airlinePnrNumber || pnrNumber || '',
                status: status || '',
                contactDetails,
                issuer,
                tripType: (isRoundTrip ? 'round-trip' : 'one-way') as 'round-trip' | 'one-way',
            };

            const outboundTicket: PdfTicket = {
                ...base,
                segments: outSegments,
                duration: outDuration,
                distance: outDistance,
                cabinCode: firstOutbound?.cabinClass || 'N/A',
                meals: firstOutbound?.mealCode || 'N/A',
                aircraft: [firstOutbound?.aircraftType, firstOutbound?.airline].filter(Boolean).join('-'),
                baggage: outSegments[0]?.baggage ?? { checkin: 'N/A', cabin: 'N/A' },
                departureDate: formatDate(firstOutbound?.departureTime),
                journeyType: 'outbound',
            };

            if (!returnBuilt) return [outboundTicket];

            const returnTicket: PdfTicket = {
                ...base,
                segments: returnBuilt.segments,
                duration: returnBuilt.totalDuration,
                distance: returnBuilt.totalDistance,
                cabinCode: firstReturn?.cabinClass || 'N/A',
                meals: firstReturn?.mealCode || 'N/A',
                aircraft: [firstReturn?.aircraftType, firstReturn?.airline].filter(Boolean).join('-'),
                baggage: returnBuilt.segments[0]?.baggage ?? { checkin: 'N/A', cabin: 'N/A' },
                departureDate: formatDate(firstReturn?.departureTime),
                journeyType: 'return',
            };

            return [outboundTicket, returnTicket];
        });
    });

    return formattedTickets.length ? formattedTickets : undefined;
}
