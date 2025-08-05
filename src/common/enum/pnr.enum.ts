import { registerEnumType } from '@nestjs/graphql';

export enum PnrStatus {
    ACTIVE = 'active',
    CANCELLED = 'cancelled',
    COMPLETED = 'completed',
    PENDING = 'pending',
    BOOKED = 'booked',
}

registerEnumType(PnrStatus, { name: 'PnrStatus' });
