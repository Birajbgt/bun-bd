import { TransactionEntity } from '@/transaction/transaction.entity';
import { TransactionStatus } from '@/transaction/transaction.enums';

export function assertSuccessfulTransaction(transaction: TransactionEntity): TransactionEntity {
    if (!transaction) {
        throw new Error('Transaction not found');
    }

    if (transaction.status !== TransactionStatus.SUCCESS) {
        throw new Error(`Transaction is not successful: ${transaction.status}`);
    }

    return transaction;
}