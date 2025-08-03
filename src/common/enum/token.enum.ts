import { registerEnumType } from '@nestjs/graphql';

export enum TokenCodeType {
    TWO_FACTOR_AUTHENTICATION = 'TWO_FACTOR_AUTHENTICATION',
    PASSWORD_RESET = 'PASSWORD_RESET',
}

registerEnumType(TokenCodeType, { name: 'TokenCodeType' });
