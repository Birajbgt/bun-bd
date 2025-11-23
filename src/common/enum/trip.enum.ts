import { registerEnumType } from '@nestjs/graphql';

export enum TripCategory {
    VACATION = 'VACATION',
    TREKKING = 'TREKKING',
}

registerEnumType(TripCategory, { name: 'TripCategory' });
