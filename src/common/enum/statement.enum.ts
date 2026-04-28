import { registerEnumType } from '@nestjs/graphql';

export enum TransactionStatementType {
    ADD = 'ADD',
    SUBTRACT = 'SUBTRACT',
    REFUND = 'REFUND',
    REFUND_CHARGE = 'REFUND_CHARGE',
}

registerEnumType(TransactionStatementType, {
    name: 'TransactionStatementType',
    description: 'Types of transaction either debit(ADD) or credit(SUBTRACT) ',
});