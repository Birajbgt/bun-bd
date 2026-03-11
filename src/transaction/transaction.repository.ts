import { Injectable, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { TransactionEntity } from './transaction.entity';
import { TransactionStatus } from './transaction.enums';
import { UserRole } from '@/common/enum/user.enum';
import { TransactionFilterInput } from '@/payment/manual/manual-payment.schema';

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

    async findById(id: string): Promise<TransactionEntity | null> {
        try {
            const transactionRepo = this.dataSource.getRepository(TransactionEntity);
            return await transactionRepo.findOne({ where: { id: id } });
        } catch (error) {
            this.logger.error('Error finding transaction by gateway ID:', error);
            throw error;
        }
    }

    async updateStatus(TransactionId: string, status: TransactionStatus): Promise<void> {
        try {
            const transactionRepo = this.dataSource.getRepository(TransactionEntity);
            await transactionRepo.update({ id: TransactionId }, { status });
        } catch (error) {
            this.logger.error('Error updating transaction status:', error);
            throw error;
        }
    }
    async findAll(filters: Partial<TransactionFilterInput> = {}): Promise<TransactionEntity[]> {
        try {
            const transactionRepo = this.dataSource.getRepository(TransactionEntity);

            const where: Record<string, any> = {};
            for (const [key, value] of Object.entries(filters)) {
                if (value !== undefined && value !== null && value !== '') {
                    if (key === 'contextId') continue;
                    where[key] = value;
                }
            }

            const qb = transactionRepo
                .createQueryBuilder('transaction')
                .where(where)
                .orderBy('transaction.createdAt', 'DESC');

            if (filters.contextId && filters.contextId.trim() !== '') {
                qb.andWhere('transaction.contextId ILIKE :contextId', { contextId: `%${filters.contextId.trim()}%` });
            }

            const transactions = await qb.getMany();

            return transactions;
        } catch (error) {
            this.logger.error('Error fetching transactions:', error);
            throw Error('Failed to fetch transactions');
        }
    }

    async findByUser(
        filters: Record<string, any> = {},
        agentId: string,
        userRole: UserRole
    ): Promise<TransactionEntity[]> {
        try {
            const transactionRepo = this.dataSource.getRepository(TransactionEntity);

            const where: Record<string, any> = {
                userRole: userRole,
                userId: agentId,
            };
            for (const [key, value] of Object.entries(filters)) {
                if (value !== undefined && value !== null && value !== '') {
                    if (key === 'contextId') continue;
                    where[key] = value;
                }
            }

            const qb = transactionRepo
                .createQueryBuilder('transaction')
                .where(where)
                .orderBy('transaction.createdAt', 'DESC');

            if (filters.contextId && filters.contextId.trim() !== '') {
                qb.andWhere('transaction.contextId ILIKE :contextId', { contextId: `%${filters.contextId.trim()}%` });
            }

            const transactions = await qb.getMany();

            return transactions;
        } catch (error) {
            this.logger.error('Error fetching transactions:', error);
            throw Error('Failed to fetch transactions');
        }
    }
}
