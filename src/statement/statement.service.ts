import { Injectable } from '@nestjs/common';
import { StatementRepository } from './statement.repository';
import { assertSuccessfulTransaction } from '@/common/utils/transaction.util';

@Injectable()
export class StatementService {
    constructor(private readonly statementRepository: StatementRepository) {}

    async create(input: any) {
        const transactionId = input?.transactionId;

        if (!transactionId) {
            throw new Error('transactionId is required');
        }

        const transaction = await this.statementRepository.getTransactionById(transactionId);

        const validTransaction = assertSuccessfulTransaction(transaction as any);

        return this.statementRepository.createLedger(validTransaction);
    }
}
