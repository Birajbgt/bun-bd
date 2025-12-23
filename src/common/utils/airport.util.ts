import airports from '@/json/airport.json';

type Airport = {
    code: string;
    airport: string;
    location: string;
};

const airportCodeToDataMap: Record<string, Airport> = {};

for (const a of airports as any[]) {
    const code = a.iata?.toUpperCase();
    if (code) {
        airportCodeToDataMap[code] = {
            code,
            airport: a.name,
            location: a.location,
        };
    }
}
export function getAirportName(code: string | undefined): string {
    if (!code) return '';
    const upperCode = code.toUpperCase();
    const airport = airportCodeToDataMap[upperCode];

    if (!airport) return upperCode;

    return `${airport.airport}, ${airport.location} (${upperCode})`;
}

export function getAirportLocation(code: string | undefined): string {
    if (!code) return '';
    const upperCode = code.toUpperCase();
    const airport = airportCodeToDataMap[upperCode];

    if (!airport) return upperCode;

    return `${airport.location} `;
}
export function getAirportData(code: string | undefined): Airport | null {
    if (!code) return null;
    const upperCode = code.toUpperCase();
    return airportCodeToDataMap[upperCode] || null;
}