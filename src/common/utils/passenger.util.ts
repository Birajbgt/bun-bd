export const getPassengerTitle = (type: string, gender: string): string => {
    const upperGender = gender?.toUpperCase?.() ?? 'M';

    if (type === 'LBR') return 'DL';

    if (['ADT', 'STU'].includes(type)) {
        return upperGender === 'M' ? 'MR' : 'MS';
    }

    if (['CNN', 'INF'].includes(type)) {
        return upperGender === 'M' ? 'MSTR' : 'MISS';
    }

    return 'MR';
};
