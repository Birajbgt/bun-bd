import { registerEnumType } from '@nestjs/graphql';

export enum PnrStatus {
    ACTIVE = 'active',
    CANCELLED = 'cancelled',
    COMPLETED = 'completed',
    PENDING = 'pending',
}

registerEnumType(PnrStatus, { name: 'PnrStatus' });
