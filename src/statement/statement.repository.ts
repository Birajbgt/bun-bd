import { Injectable, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { LedgerEntity } from '@/statement/ledger.entity';
import { TransactionEntity } from '@/transaction/transaction.entity';
import { TransactionType } from '@/transaction/transaction.enums';
import { TransactionStatementType } from '@/common/enum/statement.enum';

@Injectable()
export class StatementRepository {
    private readonly logger = new Logger('StatementRepository');
    constructor(private readonly dataSource: DataSource) {}

    async createLedgerFromTransaction(transaction: TransactionEntity): Promise<LedgerEntity> {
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

    async findTransactionById(id: string): Promise<TransactionEntity | null> {
        const TransactionRepo = this.dataSource.getRepository(TransactionEntity);

        return TransactionRepo.findOne({
            where: { id },
        });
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