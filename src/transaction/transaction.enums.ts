export enum TransactionStatus {
    PENDING = 'PENDING',
    SUCCESS = 'SUCCESS',
    FAILED = 'FAILED',
    INITIATED = 'INITIATED',
}

export enum PaymentGateway {
    CONNECT_IPS = 'CONNECT_IPS',
    ESEWA = 'ESEWA',
}

export enum TransactionType {
    FLIGHT_BOOKING = 'FLIGHT_BOOKING',
    WALLET_RECHARGE = 'WALLET_RECHARGE',
}
