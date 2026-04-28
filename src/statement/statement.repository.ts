import { Injectable, Logger } from '@nestjs/common';
import { DataSource, In, LessThan, LessThanOrEqual, MoreThanOrEqual } from 'typeorm';
import { TransactionEntity } from '@/transaction/transaction.entity';
import { LedgerEntity } from '@/statement/ledger.entity';
import { TransactionStatus, TransactionType } from '@/transaction/transaction.enums';
import { TransactionStatementType } from '@/common/enum/statement.enum';
import { AgentEntity } from '@/agent/agent.entity';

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
    async ledgerExists(referenceId: string): Promise<boolean> {
        const repo = this.dataSource.getRepository(LedgerEntity);

        const count = await repo.count({
            where: { referenceId },
        });

        return count > 0;
    }

    async getSuccessfulTransactions(): Promise<TransactionEntity[]> {
        const repo = this.dataSource.getRepository(TransactionEntity);

        return repo.find({
            where: {
                status: TransactionStatus.SUCCESS,
            },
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
            transactionType: transaction.transactionType,
            type: this.mapTransactionToStatementType(transaction.transactionType),
            userType: transaction.userRole,
            userId: transaction.userId,
            referenceId: transaction.txnID,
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

    async resolveAgencyUserIds(agencyId: string): Promise<string[]> {
        const agentRepo = this.dataSource.getRepository(AgentEntity);

        const agents = await agentRepo.find({
            where: { agencyId },
            select: ['id'],
        });

        const agentIds = agents.map((a) => a.id);

        return [agencyId, ...agentIds];
    }

    async getAgencyStatementData(agencyId: string, from?: number, to?: number) {
        const agentRepo = this.dataSource.getRepository(AgentEntity); // ✅ correct entity
        const ledgerRepo = this.dataSource.getRepository(LedgerEntity);

        // Step 1: find all agents belonging to this agency
        const agents = await agentRepo.find({ where: { agencyId } });
        const agentUserIds = agents.map((a) => a.id); // id from CommonUserEntity

        const allUserIds = [agencyId, ...agentUserIds];

        const previousEntries = from
            ? await ledgerRepo.find({
                  where: {
                      userId: In(allUserIds),
                      createdAt: LessThan(from),
                  },
              })
            : [];

        const entries = await ledgerRepo.find({
            where: {
                userId: In(allUserIds),
                ...(from && { createdAt: MoreThanOrEqual(from) }),
                ...(to && { createdAt: LessThanOrEqual(to) }),
            },
            order: { createdAt: 'ASC' },
        });

        return { previousEntries, entries };
    }
    private mapTransactionToStatementType(type: TransactionType): TransactionStatementType {
        switch (type) {
            case TransactionType.WALLET_RECHARGE:
            case TransactionType.FLIGHT_BOOKING:
                return TransactionStatementType.ADD;

            case TransactionType.WALLET_DISCHARGE:
                return TransactionStatementType.SUBTRACT;

            default:
                throw new Error(`Unknown TransactionType: ${type}`);
        }
    }
}
