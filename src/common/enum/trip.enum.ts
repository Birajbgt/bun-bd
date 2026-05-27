import { registerEnumType } from '@nestjs/graphql';

export enum TripCategory {
    VACATION = 'VACATION',
    TREKKING = 'TREKKING',
    PEAK_CLIMBING = 'PEAK_CLIMBING',
    EXPEDITION = 'EXPEDITION',
    LUXURY_TOUR = 'LUXURY_TOUR',
    KAILASH_TOURS = 'KAILASH_TOURS',
    HELICOPTER_TOURS = 'HELICOPTER_TOURS',
    PILGRIMAGE_TOURS = 'PILGRIMAGE_TOURS',
    SHORT_TOUR = 'SHORT_TOUR',
    DAY_TOUR = 'DAY_TOUR',
    ADVENTURE_ACTIVITIES = 'ADVENTURE_ACTIVITIES',
}

export enum TripDifficulty {
    EASY = 'EASY',
    MODERATE = 'MODERATE',
    HARD = 'HARD',
    EXTREME = 'EXTREME',
}

registerEnumType(TripCategory, { name: 'TripCategory' });
registerEnumType(TripDifficulty, { name: 'TripDifficulty' });
