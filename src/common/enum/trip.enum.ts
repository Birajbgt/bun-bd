import { registerEnumType } from '@nestjs/graphql';

export enum TripCategory {
    VACATION = 'VACATION',
    TREKKING = 'TREKKING',
    PEAK_CLIMBING = 'PEAK_CLIMBING',
    EXPEDITION = 'EXPEDITION',
    LUXURY_TOUR = 'LUXURY_TOUR',
}

registerEnumType(TripCategory, { name: 'TripCategory' });
