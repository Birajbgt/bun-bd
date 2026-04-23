import { Injectable, Logger } from '@nestjs/common';
import { StatementRepository } from './statement.repository';

@Injectable()
export class StatementService {
    private readonly logger = new Logger('StatementService');

    constructor(private readonly statementRepository: StatementRepository) {}

    async create(input: any): Promise<any> {
        this.logger.debug('Creating statement with input:', input);

        const transactionId = input?.transactionId;

        if (!transactionId) {
            throw new Error('transactionId is required');
        }

        const transaction = await this.statementRepository.findTransactionById(transactionId);

        if (!transaction) {
            throw new Error(`Transaction not found: ${transactionId}`);
        }

        return this.statementRepository.createLedgerFromTransaction(transaction);
    }
}
