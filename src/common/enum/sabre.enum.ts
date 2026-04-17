import { registerEnumType } from '@nestjs/graphql';

export enum TravelClass {
    Y = 'Economy',
    C = 'Business',
}

export enum Currency {
    USD = 'USD',
    NPR = 'NPR',
}

registerEnumType(TravelClass, { name: 'TravelClass' });
registerEnumType(Currency, { name: 'Currency' });
