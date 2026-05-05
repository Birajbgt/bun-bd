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
registerEnumType(TravelClass, { name: 'TravelClass' });
registerEnumType(TimeSlot, { name: 'TimeSlot' });
registerEnumType(Currency, { name: 'Currency' });
