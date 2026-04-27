import { Injectable } from '@nestjs/common';
import { StatementRepository } from './statement.repository';
import { assertSuccessfulTransaction } from '@/common/utils/transaction.util';
import { TransactionStatementType } from '@/common/enum/statement.enum';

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

    async getStatement(userId: string, from?: number, to?: number) {
        const { previousEntries, entries } = await this.statementRepository.getStatementData(userId, from, to);

        let openingBalance = 0;

        for (const entry of previousEntries) {
            openingBalance += entry.type === TransactionStatementType.ADD ? entry.amount : -entry.amount;
        }

        let runningBalance = openingBalance;

        const transactions = entries.map((entry) => {
            runningBalance += entry.type === TransactionStatementType.ADD ? entry.amount : -entry.amount;

            return {
                ...entry,
                balance: runningBalance,
            };
        });

        const closingBalance = runningBalance;

        return {
            openingBalance,
            closingBalance,
            transactions,
        };
    }
}
