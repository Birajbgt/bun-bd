import { registerEnumType } from '@nestjs/graphql';

export enum TransactionStatus {
    PENDING = 'PENDING',
    SUCCESS = 'SUCCESS',
    FAILED = 'FAILED',
    INITIATED = 'INITIATED',
}

export enum PaymentGateway {
    CONNECT_IPS = 'CONNECT_IPS',
    ESEWA = 'ESEWA',
    MANUAL = 'MANUAL',
    WALLET = 'WALLET',
}

export enum TransactionType {
    FLIGHT_BOOKING = 'FLIGHT_BOOKING',
    WALLET_RECHARGE = 'WALLET_RECHARGE',
    WALLET_DISCHARGE = 'WALLET_DISCHARGE',
}

registerEnumType(TransactionType, { name: 'TransactionType' });
registerEnumType(PaymentGateway, { name: 'PaymentGateway' });
registerEnumType(TransactionStatus, { name: 'TransactionStatus' });
