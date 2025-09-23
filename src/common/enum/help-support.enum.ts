import { registerEnumType } from '@nestjs/graphql';

export enum StatusEnum {
    SOLVED = 'Solved',
    IN_PROCESS = 'InProgress',
    PENDING = 'Pending',
    RESOLVED = 'Resolving',
    REJECTED = 'Rejected',
}

registerEnumType(StatusEnum, { name: 'StatusEnum' });
