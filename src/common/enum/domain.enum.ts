import { registerEnumType } from '@nestjs/graphql';

export enum DomainEnum {
    AU = 'au',
    COM = 'COM',
}

registerEnumType(DomainEnum, { name: 'DomainEnum' });
