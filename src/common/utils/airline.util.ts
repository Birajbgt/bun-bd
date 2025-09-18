import airlines from '@/json/airline.json';

const airlineCodeToNameMap: Record<string, string> = {};

for (const airline of airlines) {
    airlineCodeToNameMap[airline.code.toUpperCase()] = airline.name_translations?.en || airline.name || airline.code;
}

export function getAirlineName(code: string | undefined): string {
    if (!code) return '';
    const upperCode = code.toUpperCase();
    const name = airlineCodeToNameMap[upperCode] || '';
    return name ? `${name} (${upperCode})` : upperCode;
}
