import { registerEnumType } from '@nestjs/graphql';

export enum ValidPnrRole {
    AGENT = 'AGENT',
    USER = 'USER',
}
export enum TtlUserRole {
    USER = 'USER',
    AGENCY = 'AGENCY',
}

export enum PnrStatus {
    ACTIVE = 'active',
    CANCELLED = 'cancelled',
    COMPLETED = 'completed',
    PENDING = 'pending',
    BOOKED = 'booked',
}
export enum TicketStatus {
    VOIDCLAIM = 'voidclaim',
    CANCELLED = 'cancelled',
    BOOKED = 'booked',
}

export enum TripType {
    ONE_WAY = 'one-way',
    ROUND_TRIP = 'round-trip',
    MULTI_CITY = 'multi-city',
}

export enum MarkupType {
    // PERCENTAGE = 'percentage',
    FIXED = 'fixed',
}

export enum AssignedType {
    B2B = 'B2B',
    B2C = 'B2C',
}

export enum PassengerType {
    ADT = 'ADT',
    CNN = 'CNN',
    INF = 'INF',
    LBR = 'LBR',
    STU = 'STU',
}

registerEnumType(PnrStatus, { name: 'PnrStatus' });
registerEnumType(TicketStatus, { name: 'TicketStatus' });
registerEnumType(TtlUserRole, { name: 'TtlUserRole' });
registerEnumType(TripType, { name: 'TripType' });
registerEnumType(MarkupType, { name: 'MarkupType' });
registerEnumType(AssignedType, { name: 'AssignedType' });
registerEnumType(PassengerType, { name: 'PassengerType' });
registerEnumType(ValidPnrRole, { name: 'ValidPnrRole' });
