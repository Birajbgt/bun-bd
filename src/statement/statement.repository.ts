import { Injectable, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { TransactionEntity } from '@/transaction/transaction.entity';
import { LedgerEntity } from '@/statement/ledger.entity';
import { TransactionType } from '@/transaction/transaction.enums';
import { TransactionStatementType } from '@/common/enum/statement.enum';
import { LessThan, MoreThanOrEqual, LessThanOrEqual } from 'typeorm';

@Injectable()
export class StatementRepository {
    private readonly logger = new Logger('StatementRepository');
    constructor(private readonly dataSource: DataSource) {}

    async getTransactionById(id: string): Promise<TransactionEntity | null> {
        const repo = this.dataSource.getRepository(TransactionEntity);

        return repo.findOne({
            where: { id },
        });
    }

    async createLedger(transaction: TransactionEntity): Promise<LedgerEntity> {
        const LedgerRepo = this.dataSource.getRepository(LedgerEntity);

        const ledger = LedgerRepo.create({
            currency: transaction.currency,
            medium: transaction.gateway,
            amount: transaction.amount,
            contextId: transaction.contextId,
            status: transaction.status,
            type: this.mapTransactionToStatementType(transaction.transactionType),
            userType: transaction.userRole,
            userId: transaction.userId,
        });

        return LedgerRepo.save(ledger);
    }

    async getStatementData(userId: string, from?: number, to?: number) {
        const repo = this.dataSource.getRepository(LedgerEntity);

        const previousEntries = from
            ? await repo.find({
                  where: {
                      userId,
                      createdAt: LessThan(from),
                  },
              })
            : [];

        const entries = await repo.find({
            where: {
                userId,
                ...(from && { createdAt: MoreThanOrEqual(from) }),
                ...(to && { createdAt: LessThanOrEqual(to) }),
            },
            order: {
                createdAt: 'ASC',
            },
        });

        return {
            previousEntries,
            entries,
        };
    }

    private mapTransactionToStatementType(type: TransactionType): TransactionStatementType {
        switch (type) {
            case TransactionType.FLIGHT_BOOKING:
            case TransactionType.WALLET_RECHARGE:
                return TransactionStatementType.ADD;

            case TransactionType.WALLET_DISCHARGE:
                return TransactionStatementType.SUBTRACT;

            default:
                throw new Error(`Unknown TransactionType: ${type}`);
        }
    }
}
