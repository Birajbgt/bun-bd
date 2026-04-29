import { Injectable } from '@nestjs/common';
import { RefundRepository } from './refund.repository';
import { TransactionStatus } from '@/transaction/transaction.enums';
import { TransactionPreview, RefundResponse } from './refund.schema';

@Injectable()
export class RefundService {
    constructor(private readonly refundRepository: RefundRepository) {}

    async processRefund(transactionId: string, refundCharge: number = 0, note?: string): Promise<RefundResponse> {
        const transaction = await this.refundRepository.findTransactionByTxnId(transactionId);

        if (!transaction) {
            throw new Error(`Transaction ${transactionId} not found`);
        }

        if (transaction.status !== TransactionStatus.SUCCESS) {
            throw new Error(`Only successful transactions can be refunded. Current status: ${transaction.status}`);
        }

        if (transaction.isRefunded) {
            throw new Error(`Transaction ${transactionId} has already been refunded`);
        }

        const originalAmount = Number(transaction.amount);
        const refundedAmount = originalAmount - refundCharge;

        await this.refundRepository.processRefund(transaction, refundCharge, note);

        return {
            message: `Refund processed for transaction ${transactionId}`,
            originalAmount,
            refundCharge,
            refundedAmount,
        };
    }

    async getTransaction(transactionId: string): Promise<TransactionPreview> {
        const transaction = await this.refundRepository.findTransactionByTxnId(transactionId);

        if (!transaction) {
            throw new Error(`Transaction ${transactionId} not found`);
        }

        return {
            txnID: transaction.txnID,
            amount: Number(transaction.amount),
            status: transaction.status,
            isRefunded: transaction.isRefunded,
            gateway: transaction.gateway,
            transactionType: transaction.transactionType,
        };
    }
}
