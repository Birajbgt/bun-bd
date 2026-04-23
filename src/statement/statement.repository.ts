import { Injectable, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { LedgerEntity } from '@/statement/ledger.entity';
import { TransactionEntity } from '@/transaction/transaction.entity';
import { TransactionUtil } from '@/common/utils/transaction.util';
import { TransactionType } from '@/transaction/transaction.enums';
import { TransactionStatementType } from '@/common/enum/statement.enum';

@Injectable()
export class StatementRepository {
    private readonly logger = new Logger('StatementRepository');
    constructor(private readonly dataSource: DataSource) {}

    async createStatementData(response: any): Promise<LedgerEntity> {
        this.logger.debug('Creating tickets from response:', response);
        try {
            const status = response?.status;
            const pnrNumber = response?.Request?.AirTicketRQ?.Itinerary?.ID || '';

            if (!status) {
                throw new Error('No status found in response');
            }
            if (status != true) {
                throw new Error('status not successfully ');
            }
            const TransactionRepo = this.dataSource.getRepository(TransactionEntity);
            const transactionId = await TransactionUtil(pnrNumber, TransactionRepo);
            if (!transactionId) {
                throw new Error(`PNR with number ${pnrNumber} not found`);
            }

            const LedgerRepo = this.dataSource.getRepository(LedgerEntity);

            const ledgerEntity = LedgerRepo.create({
                currency: transactionId.currency,
                medium: transactionId.gateway,
                amount: transactionId.amount,
                contextId: transactionId.contextId,
                status: transactionId.status,
                type: mapTransactionToStatementType(transactionId.transactionType),
                userType: transactionId.userRole,
                userId: transactionId.userId,
            });

            return ledgerEntity;
        } catch (error) {
            this.logger.error('Error creating tickets from response:', error);
            throw error;
        }
    }
}
function mapTransactionToStatementType(type: TransactionType): TransactionStatementType {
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
