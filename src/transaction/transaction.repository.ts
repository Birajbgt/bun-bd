import { Injectable, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { TransactionEntity } from './transaction.entity';
import { TransactionStatus } from './transaction.enums';

@Injectable()
export class TransactionRepository {
    private readonly logger = new Logger(TransactionRepository.name);

    constructor(private readonly dataSource: DataSource) {}

    async createTransaction(input: Partial<TransactionEntity>): Promise<TransactionEntity> {
        try {
            const transactionRepo = this.dataSource.getRepository(TransactionEntity);
            const transaction = transactionRepo.create(input);
            await transactionRepo.save(transaction);
            return transaction;
        } catch (error) {
            this.logger.error('Error creating transaction:', error);
            throw error;
        }
    }

    async findByGatewayTransactionId(gatewayTransactionId: string): Promise<TransactionEntity | null> {
        try {
            const transactionRepo = this.dataSource.getRepository(TransactionEntity);
            return await transactionRepo.findOne({ where: { gatewayTransactionId } });
        } catch (error) {
            this.logger.error('Error finding transaction by gateway ID:', error);
            throw error;
        }
    }

    async updateStatus(gatewayTransactionId: string, status: TransactionStatus): Promise<void> {
        try {
            const transactionRepo = this.dataSource.getRepository(TransactionEntity);
            await transactionRepo.update({ gatewayTransactionId }, { status });
        } catch (error) {
            this.logger.error('Error updating transaction status:', error);
            throw error;
        }
    }
}
