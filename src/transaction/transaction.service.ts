import { forwardRef, Inject, Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { TransactionRepository } from './transaction.repository';
import { TransactionEntity } from './transaction.entity';
import { PaymentGateway, TransactionStatus } from './transaction.enums';
import { UserRole } from '@/common/enum/user.enum';
import { TransactionFilterInput } from '@/payment/manual/manual-payment.schema';
import { NotificationService } from '@/notification/notification.service';
import { AdminService } from '@/admin/admin.service';

@Injectable()
export class TransactionService {
    private readonly logger = new Logger(TransactionService.name);

    constructor(
        private readonly repo: TransactionRepository,
        @Inject(forwardRef(() => NotificationService))
        private readonly notification: NotificationService,
        private readonly adminService: AdminService
    ) {}

    async create(input: Partial<TransactionEntity>): Promise<TransactionEntity> {
        try {
            const transaction = await this.repo.createTransaction(input);
            if (transaction.status === TransactionStatus.PENDING) {
                await this.notifyPendingTransaction(transaction);
            }
            return transaction;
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

    async updateStatus(transactionId: string, status: TransactionStatus): Promise<void> {
        try {
            await this.repo.updateStatus(transactionId, status);
            if (status === TransactionStatus.PENDING) {
                const transaction = await this.repo.findById(transactionId);
                if (transaction) {
                    await this.notifyPendingTransaction(transaction);
                }
            }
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

    private async notifyPendingTransaction(transaction: TransactionEntity): Promise<void> {
        const gatewayLabel: Record<PaymentGateway, string> = {
            [PaymentGateway.MANUAL]: 'Manual',
            [PaymentGateway.WALLET]: 'Wallet',
            [PaymentGateway.ESEWA]: 'eSewa',
            [PaymentGateway.CONNECT_IPS]: 'ConnectIPS',
        };

        const label = gatewayLabel[transaction.gateway];

        const admin = await this.adminService.getSuperAdmin();

        if (!admin) throw new Error('Admin not found');

        await this.notification.sendNotification({
            title: 'Transaction Pending',
            body: `${label} transaction pending from ${transaction.userId}`,
            userId: admin.id,
            userType: UserRole.ADMIN,
        });
    }
    async countPendingByGateway(): Promise<{ gateway: PaymentGateway; count: number; latestAt: Date | null }[]> {
        try {
            return await this.repo.countPendingByGateway();
        } catch (error) {
            this.logger.error('Failed to count pending transactions by gateway', error);
            throw new InternalServerErrorException('Failed to count pending transactions');
        }
    }
}
