import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { TransactionRepository } from './transaction.repository';
import { TransactionEntity } from './transaction.entity';
import { TransactionStatus } from './transaction.enums';
import { UserRole } from '@/common/enum/user.enum';
import { TransactionFilterInput } from '@/payment/manual/manual-payment.schema';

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

    async findById(id: string): Promise<TransactionEntity | null> {
        try {
            return await this.repo.findById(id);
        } catch (error) {
            this.logger.error('Failed to find transaction', error);
            throw new InternalServerErrorException('Failed to find transaction');
        }
    }
    async findByTxnId(id: string): Promise<TransactionEntity | null> {
        try {
            return await this.repo.findByTxnId(id);
        } catch (error) {
            this.logger.error('Failed to find transaction', error);
            throw new InternalServerErrorException('Failed to find transaction');
        }
    }

    async updateStatus(TransactionId: string, status: TransactionStatus): Promise<void> {
        try {
            await this.repo.updateStatus(TransactionId, status);
        } catch (error) {
            this.logger.error('Failed to update transaction status', error);
            throw new InternalServerErrorException('Failed to update transaction status');
        }
    }
    async findAll(filters: Partial<TransactionFilterInput> = {}): Promise<TransactionEntity[]> {
        try {
            const transactions = await this.repo.findAll(filters);
            return transactions;
        } catch (error) {
            this.logger.error('Failed to fetch transactions', error);
            throw new InternalServerErrorException('Failed to fetch transactions');
        }
    }
    async findByUser(
        filters: Record<string, any> = {},
        agentId: string,
        userRole: UserRole
    ): Promise<TransactionEntity[]> {
        try {
            const transactions = await this.repo.findByUser(filters, agentId, userRole);
            return transactions;
        } catch (error) {
            this.logger.error('Failed to fetch transactions', error);
            throw new InternalServerErrorException('Failed to fetch transactions');
        }
    }
}
