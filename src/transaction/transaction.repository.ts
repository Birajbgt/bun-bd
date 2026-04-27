import { Injectable, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { TransactionEntity } from './transaction.entity';
import { PaymentGateway, TransactionStatus } from './transaction.enums';
import { UserRole } from '@/common/enum/user.enum';
import { TransactionFilterInput } from '@/payment/manual/manual-payment.schema';
import { StatementService } from '@/statement/statement.service';

@Injectable()
export class TransactionRepository {
    private readonly logger = new Logger(TransactionRepository.name);

    constructor(
        private readonly dataSource: DataSource,
        private readonly statementService: StatementService
    ) {}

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

    async findByTxnId(id: string): Promise<TransactionEntity | null> {
        try {
            const transactionRepo = this.dataSource.getRepository(TransactionEntity);
            return await transactionRepo.findOne({ where: { txnID: id } });
        } catch (error) {
            this.logger.error('Error finding transaction by gateway ID:', error);
            throw error;
        }
    }
    async updateStatus(transactionId: string, status: TransactionStatus): Promise<void> {
        try {
            const transactionRepo = this.dataSource.getRepository(TransactionEntity);
            const transaction = await transactionRepo.findOne({
                where: { id: transactionId },
            });
            if (!transaction) {
                throw new Error(`Transaction not found: ${transactionId}`);
            }
            if (transaction.status === TransactionStatus.SUCCESS) {
                this.logger.warn(`Transaction already SUCCESS, skipping update. txnID=${transaction.txnID}`);
                return;
            }
            transaction.status = status;
            await transactionRepo.save(transaction);
            this.logger.log(
                `Transaction status updated: txnID=${transaction.txnID}, ${transaction.status} -> ${status}`
            );

            if (status === TransactionStatus.SUCCESS) {
                await this.statementService.createLedger(transaction.id);
            }
        } catch (error) {
            this.logger.error(`Error updating transaction status for ${transactionId}`, error.stack);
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

    async countPendingByGateway(): Promise<{ gateway: PaymentGateway; count: number; latestAt: Date | null }[]> {
        try {
            const transactionRepo = this.dataSource.getRepository(TransactionEntity);

            const raw = await transactionRepo
                .createQueryBuilder('transaction')
                .select('transaction.gateway', 'gateway')
                .addSelect('COUNT(*)', 'count')
                .addSelect('MAX(transaction.createdAt)', 'latestAt')
                .where('transaction.status = :status', { status: TransactionStatus.PENDING })
                .groupBy('transaction.gateway')
                .getRawMany();

            return raw.map((r) => ({
                gateway: r.gateway,
                count: Number(r.count),
                latestAt: new Date(Number(r.latestAt)) ?? null,
            }));
        } catch (error) {
            this.logger.error('Error counting pending transactions by gateway:', error);
            throw error;
        }
    }
}
