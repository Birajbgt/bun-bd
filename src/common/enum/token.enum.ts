import { registerEnumType } from '@nestjs/graphql';

export enum TokenCodeType {
    TWO_FACTOR_AUTHENTICATION = 'TWO_FACTOR_AUTHENTICATION',
    PASSWORD_RESET = 'PASSWORD_RESET',
    FORGET_PASSWORD = 'FORGET_PASSWORD',
}

registerEnumType(TokenCodeType, { name: 'TokenCodeType' });
