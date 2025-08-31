export const formatDescriptionToKgOnly = (desc: string): string => {
    const match = desc?.match(/(\d+(?:\.\d+)?)\s*KILOGRAMS?/i);
    return match ? `${match[1]} kg` : desc;
};

export const formatIfPieceCount = (provisionType: string, baggage: { pieceCount?: number } | null): string | null => {
    if (provisionType === 'B' && baggage?.pieceCount === 1) {
        return '7 KG';
    }
    return null;
};

export function parseSectorBaggage(
    details: string[]
): Record<string, { checkInBaggage?: string; cabinBaggage?: string }> {
    const baggageMap: Record<string, { checkInBaggage?: string; cabinBaggage?: string }> = {};

    for (const line of details) {
        const checkInMatch = line.match(/-(\w{6})-(\d+KG)/);
        if (line.includes('BAG ALLOWANCE') && checkInMatch) {
            const [, sector, weight] = checkInMatch;
            baggageMap[sector] = baggageMap[sector] || {};
            baggageMap[sector].checkInBaggage = weight;
        }

        const cabinMatch = line.match(/((?:\w{6}\s+)*\w{6})-(\d+P\/\d+KG)/);
        if (cabinMatch) {
            const sectorsRaw = cabinMatch[1];
            const allowance = cabinMatch[2];
            const sectors = sectorsRaw.trim().split(/\s+/);

            sectors.forEach((sector) => {
                baggageMap[sector] = baggageMap[sector] || {};
                baggageMap[sector].cabinBaggage = allowance;
            });
        }
    }
    return baggageMap;
}

export function parseSectorBaggages(details: string[]) {
    const baggageMap: Record<
        string,
        {
            checkInBaggage?: string;
            cabinBaggage?: string;
        }
    > = {};

    for (const line of details) {
        const checkInMatch = line.match(/BAG ALLOWANCE-(\w{6})-(\d+KG)/);
        if (checkInMatch) {
            const [, sector, weight] = checkInMatch;
            baggageMap[sector] = baggageMap[sector] || {};
            baggageMap[sector].checkInBaggage = weight;
        }

        const cabinMatch = line.match(/((?:\w{6}\s+)*\w{6})-(\d+P\/\d+KG)/);
        if (cabinMatch) {
            const sectorsRaw = cabinMatch[1];
            const allowance = cabinMatch[2];
            const sectors = sectorsRaw.trim().split(/\s+/);

            for (const sector of sectors) {
                baggageMap[sector] = baggageMap[sector] || {};
                baggageMap[sector].cabinBaggage = allowance;
            }
        }
    }

    return baggageMap;
}

export function processBaggageDetails(baggageDetails: any[]) {
    if (!baggageDetails) return undefined;

    const allDetailLines = baggageDetails
        .map((b) => b.detail?.baggageData)
        .filter(Boolean)
        .flatMap((details: string[]) => details);

    return parseSectorBaggage(allDetailLines);
}

