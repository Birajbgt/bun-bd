import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { LedgerEntity } from '@/statement/ledger.entity';
import { TransactionStatementType } from '@/common/enum/statement.enum';

@Injectable()
export class ReversalRepository {
    constructor(private readonly dataSource: DataSource) {}

    async findLedgerEntryById(id: string): Promise<LedgerEntity | null> {
        return this.dataSource.getRepository(LedgerEntity).findOne({ where: { id } });
    }

    async reverse(original: LedgerEntity, note: string): Promise<LedgerEntity> {
        const ledgerRepo = this.dataSource.getRepository(LedgerEntity);

        const oppositeType =
            original.type === TransactionStatementType.ADD
                ? TransactionStatementType.SUBTRACT
                : TransactionStatementType.ADD;

        return this.dataSource.transaction(async (manager) => {
            const reversalEntry = ledgerRepo.create({
                userId: original.userId,
                userType: original.userType,
                type: oppositeType,
                amount: original.amount,
                currency: original.currency,
                contextId: original.contextId,
                medium: original.medium,
                status: 'REVERSED',
                transactionType: original.transactionType,
                referenceId: original.referenceId,
                reversalOfEntryId: original.id,
                reversalNote: note,
            });
            const savedReversal = await manager.save(LedgerEntity, reversalEntry);

            await manager.save(LedgerEntity, {
                ...original,
                isReversed: true,
                reversedByEntryId: savedReversal.id,
                reversalNote: note,
                reversedAt: Date.now(),
            });

            return savedReversal;
        });
    }
}
