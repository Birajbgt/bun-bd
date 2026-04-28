import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { TransactionEntity } from '@/transaction/transaction.entity';
import { LedgerEntity } from '@/statement/ledger.entity';
import { TransactionStatementType } from '@/common/enum/statement.enum';
import { TransactionStatus } from '@/transaction/transaction.enums';

@Injectable()
export class RefundRepository {
    constructor(private readonly dataSource: DataSource) {}

    async findTransactionByTxnId(txnID: string): Promise<TransactionEntity | null> {
        return this.dataSource.getRepository(TransactionEntity).findOne({ where: { txnID } });
    }

    async processRefund(transaction: TransactionEntity, refundCharge: number, note?: string): Promise<void> {
        const originalAmount = Number(transaction.amount);
        const refundedAmount = originalAmount - refundCharge;

        if (refundedAmount < 0) {
            throw new Error('Refund charge cannot exceed the transaction amount');
        }

        await this.dataSource.transaction(async (manager) => {
            // 1. SUBTRACT original amount from ledger (reverse the original entry)
            await manager.save(
                manager.getRepository(LedgerEntity).create({
                    userId: transaction.userId,
                    userType: transaction.userRole,
                    type: TransactionStatementType.SUBTRACT,
                    amount: originalAmount,
                    currency: transaction.currency,
                    contextId: transaction.contextId,
                    medium: transaction.gateway,
                    status: 'REFUNDED',
                    transactionType: transaction.transactionType,
                    referenceId: transaction.txnID,
                })
            );

            await manager.save(
                manager.getRepository(LedgerEntity).create({
                    userId: transaction.userId,
                    userType: transaction.userRole,
                    type: TransactionStatementType.ADD,
                    amount: refundedAmount,
                    currency: transaction.currency,
                    contextId: transaction.contextId,
                    medium: transaction.gateway,
                    status: 'REFUNDED',
                    transactionType: transaction.transactionType,
                    referenceId: transaction.txnID,
                })
            );
            await manager.save(TransactionEntity, {
                ...transaction,
                isRefunded: true,
                refundCharge,
                refundedAmount,
                refundNote: note,
                refundedAt: Date.now(),
                status: TransactionStatus.SUCCESS,
            });
        });
    }
}
