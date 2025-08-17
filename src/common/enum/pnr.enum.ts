import { registerEnumType } from '@nestjs/graphql';

export enum PnrStatus {
    ACTIVE = 'active',
    CANCELLED = 'cancelled',
    COMPLETED = 'completed',
    PENDING = 'pending',
    BOOKED = 'booked',
}

export enum TripType {
    ONE_WAY = 'one-way',
    ROUND_TRIP = 'round-trip',
    MULTI_CITY = 'multi-city',
}


export enum PassengerType {
    ADT = 'ADT',
    CNN = 'CNN',
    INF = 'INF',
    LBR = 'LBR',
    STU = 'STU',
}

registerEnumType(PnrStatus, { name: 'PnrStatus' });
registerEnumType(TripType, { name: 'TripType' });
registerEnumType(PassengerType, { name: 'PassengerType' });
