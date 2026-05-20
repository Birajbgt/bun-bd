import { registerEnumType } from '@nestjs/graphql';

export enum TravelClass {
    Y = 'Economy',
    C = 'Business',
    F = 'FirstClass',
    S = 'PremiumEconomy',
}

export enum Currency {
    USD = 'USD',
    NPR = 'NPR',
}
export enum TimeSlot {
    MORNING = 'morning',
    AFTERNOON = 'afternoon',
    EVENING = 'evening',
    NIGHT = 'night',
}

export enum TransitType {
    DIRECT = 'DIRECT',
    ONE_STOP = 'ONE_STOP',
    TWO_STOPS = 'TWO_STOPS',
    TWO_PLUS = 'TWO_PLUS',
}
registerEnumType(TravelClass, { name: 'TravelClass' });
registerEnumType(TimeSlot, { name: 'TimeSlot' });
registerEnumType(Currency, { name: 'Currency' });
registerEnumType(TransitType, { name: 'TransitType' });
