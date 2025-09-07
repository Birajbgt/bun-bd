import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { TransactionRepository } from './transaction.repository';
import { TransactionEntity } from './transaction.entity';
import { TransactionStatus } from './transaction.enums';

@Injectable()
export class TransactionService {
    private readonly logger = new Logger(TransactionService.name);

    constructor(private readonly repo: TransactionRepository) {}

    async create(input: Partial<TransactionEntity>): Promise<TransactionEntity> {
        try {
            return await this.repo.createTransaction(input);
        } catch (error) {
            this.logger.error('Failed to create transaction', error);
            throw new InternalServerErrorException('Failed to create transaction');
        }
    }

    async findByGatewayTransactionId(gatewayTransactionId: string): Promise<TransactionEntity | null> {
        try {
            return await this.repo.findByGatewayTransactionId(gatewayTransactionId);
        } catch (error) {
            this.logger.error('Failed to find transaction', error);
            throw new InternalServerErrorException('Failed to find transaction');
        }
    }

    async updateStatus(gatewayTransactionId: string, status: TransactionStatus): Promise<void> {
        try {
            await this.repo.updateStatus(gatewayTransactionId, status);
        } catch (error) {
            this.logger.error('Failed to update transaction status', error);
            throw new InternalServerErrorException('Failed to update transaction status');
        }
    }
}
