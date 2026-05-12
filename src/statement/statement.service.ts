import { Inject, Injectable } from '@nestjs/common';
import { StatementRepository } from './statement.repository';
import { assertSuccessfulTransaction } from '@/common/utils/transaction.util';
import { TransactionStatementType } from '@/common/enum/statement.enum';
import { LedgerEntity } from '@/statement/ledger.entity';
import { PubSub } from 'graphql-subscriptions';
import { STATEMENT_PUB_SUB } from './statement.constant';

@Injectable()
export class StatementService {
    constructor(
        private readonly statementRepository: StatementRepository,
        @Inject(STATEMENT_PUB_SUB) private readonly pubSub: PubSub
    ) {}

    async create(input: any) {
        const transactionId = input?.transactionId;

        if (!transactionId) {
            throw new Error('transactionId is required');
        }

        const transaction = await this.statementRepository.getTransactionById(transactionId);

        const validTransaction = assertSuccessfulTransaction(transaction as any);

        const ledger = await this.statementRepository.createLedger(validTransaction);

        const { closingBalance } = await this.getStatement(validTransaction.userId);

        await this.pubSub.publish('statementUpdated', {
            statementUpdated: {
                id: ledger.id,
                amount: Number(ledger.amount),
                balance: closingBalance,
                createdAt: ledger.createdAt,
                type: ledger.type,
                status: ledger.status,
                medium: ledger.medium,
                contextId: ledger.contextId,
                userId: validTransaction.userId,
            },
        });

        return ledger;
    }

    async createLedger(input: string) {
        const transactionId = input;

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
            const amount = Number(entry.amount);
            openingBalance += entry.type === TransactionStatementType.ADD ? amount : -amount;
        }

        let runningBalance = openingBalance;

        const transactions = entries.map((entry) => {
            const amount = Number(entry.amount);

            runningBalance += entry.type === TransactionStatementType.ADD ? amount : -amount;

            return {
                ...entry,
                balance: runningBalance,
                amount: amount,
            };
        });

        const closingBalance = runningBalance;

        const result = {
            openingBalance,
            closingBalance,
            transactions,
        };
        return result;
    }

    async getAgencyStatement(agencyId: string, from?: number, to?: number) {
        const { previousEntries, entries } = await this.statementRepository.getAgencyStatementData(agencyId, from, to);
        return this.computeStatement(previousEntries, entries);
    }
    private computeStatement(previousEntries: LedgerEntity[], entries: LedgerEntity[]) {
        let openingBalance = 0;
        for (const entry of previousEntries) {
            const amount = Number(entry.amount);
            openingBalance += entry.type === TransactionStatementType.ADD ? amount : -amount;
        }

        let runningBalance = openingBalance;
        const transactions = entries.map((entry) => {
            const amount = Number(entry.amount);
            runningBalance += entry.type === TransactionStatementType.ADD ? amount : -amount;
            return { ...entry, balance: runningBalance, amount };
        });

        return {
            openingBalance,
            closingBalance: runningBalance,
            transactions,
        };
    }
    async syncTransactionsToLedger() {
        const transactions = await this.statementRepository.getSuccessfulTransactions();
        const ledgerRepo = this.statementRepository['dataSource'].getRepository(LedgerEntity);

        const ledgerEntries: LedgerEntity[] = [];

        for (const tx of transactions) {
            const valid = assertSuccessfulTransaction(tx);

            const exists = await this.statementRepository.ledgerExists(valid.id);

            if (exists) continue;

            const ledger = ledgerRepo.create({
                currency: valid.currency,
                medium: valid.gateway,
                amount: valid.amount,
                contextId: valid.contextId,
                status: valid.status,
                type: this.statementRepository['mapTransactionToStatementType'](valid.transactionType),
                userType: valid.userRole,
                userId: valid.userId,
            });

            ledgerEntries.push(ledger);
        }

        return ledgerRepo.save(ledgerEntries);
    }
}
