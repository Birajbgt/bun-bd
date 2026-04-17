import { Injectable, Logger, BadRequestException, Inject, forwardRef } from '@nestjs/common';
import { NotificationRepository } from '@/notification/notification.repository';
import {
    CreateNotificationInput,
    BroadcastNotificationInput,
    CreateNotificationForAdminInput,
} from '@/notification/notification.schema';
import { PubSubEngine } from 'graphql-subscriptions';
import { NOTIFICATION, PUB_SUB } from '@/notification/notification.constants';
import { UserRole } from '@/common/enum/user.enum';
import { NotificationEntity } from '@/notification/notification.entity';
import { UserService } from '@/user/user.service';
import { AdminService } from '@/admin/admin.service';
import { AgencyService } from '@/agency/agency.service';
import { AgentService } from '@/agent/agent.service';
import { PendingTransactionCounts } from '@/notification/dtos/pending-transaction-count.dto';
import { PaymentGateway } from '@/transaction/transaction.enums';
import { TransactionService } from '@/transaction/transaction.service';

@Injectable()
export class NotificationService {
    private readonly logger = new Logger(NotificationService.name);

    constructor(
        @Inject(PUB_SUB) private readonly pubSub: PubSubEngine,
        private readonly notificationRepository: NotificationRepository,
        private readonly userService: UserService,
        private readonly adminService: AdminService,
        private readonly agencyService: AgencyService,
        private readonly agentService: AgentService,
        @Inject(forwardRef(() => TransactionService))
        private readonly transactionService: TransactionService
    ) {}

    async sendNotification(input: CreateNotificationInput): Promise<NotificationEntity> {
        this.logger.log(`Sending notification to ${input.userType} ${input.userId}`);
        try {
            const notification = await this.notificationRepository.createNotification(input);
            await this.pubSub.publish(NOTIFICATION, {
                notification: notification,
            });
            this.logger.log(`Notification sent to ${input.userType} ${input.userId}`);
            return notification;
        } catch (error) {
            this.logger.error(`Failed to send notification: ${error.message}`, error.stack);
            throw new BadRequestException('Failed to send notification');
        }
    }
    async sendNotificationToSuperAdmin(input: CreateNotificationForAdminInput): Promise<NotificationEntity> {
        const superAdmin = await this.adminService.getSuperAdmin();
        if (!superAdmin) {
            throw new BadRequestException('Super admin not found');
        }
        try {
            const createInput: CreateNotificationInput = {
                title: input.title,
                body: input.body,
                userId: superAdmin.id,
                userType: UserRole.ADMIN,
            };

            const notification = await this.notificationRepository.createNotification(createInput);
            await this.pubSub.publish(NOTIFICATION, {
                notification: notification,
            });
            this.logger.log(`Notification sent to Admin `);
            return notification;
        } catch (error) {
            this.logger.error(`Failed to send notification: ${error.message}`, error.stack);
            throw new BadRequestException('Failed to send notification');
        }
    }

    async sendTestPingNotification(input: CreateNotificationInput): Promise<NotificationEntity> {
        this.logger.log(`Sending test ping notification to ${input.userType} ${input.userId}`);

        const testNotification: CreateNotificationInput = {
            ...input,
            title: input.title || 'Test Notification',
            body: input.body || 'This is a test ping notification.',
        };

        return this.sendNotification(testNotification);
    }

    async sendBroadcastNotification(input: BroadcastNotificationInput): Promise<void> {
        this.logger.log(`Broadcasting notification to roles: ${input.targetRoles.join(', ')}`);
        try {
            const userIds = await this.getUserIdsForRoles(input.targetRoles);
            if (userIds.length === 0) {
                this.logger.warn('No users found for the specified roles to broadcast notification.');
                return;
            }

            const notificationInputs: CreateNotificationInput[] = userIds.map(({ id, role }) => ({
                title: input.title,
                body: input.body,
                userId: id,
                userType: role,
            }));

            const notifications = await this.notificationRepository.createManyNotifications(notificationInputs);

            for (const notification of notifications) {
                await this.pubSub.publish(NOTIFICATION, {
                    notification: notification,
                });
            }
        } catch (error) {
            this.logger.error(`Failed to broadcast notification: ${error.message}`, error.stack);
            throw new BadRequestException('Failed to broadcast notification');
        }
    }

    private async getUserIdsForRoles(roles: UserRole[]): Promise<{ id: string; role: UserRole }[]> {
        const roleSet = new Set(roles);
        const promises: Promise<{ id: string; role: UserRole }[]>[] = [];

        if (roleSet.has(UserRole.USER)) {
            promises.push(
                this.userService.findAllIds().then((users) => users.map((u) => ({ id: u.id, role: UserRole.USER })))
            );
        }

        if (roleSet.has(UserRole.ADMIN)) {
            promises.push(
                this.adminService.findAllIds().then((admins) => admins.map((a) => ({ id: a.id, role: UserRole.ADMIN })))
            );
        }

        if (roleSet.has(UserRole.AGENCY)) {
            promises.push(
                this.agencyService
                    .findAllIds()
                    .then((agencies) => agencies.map((a) => ({ id: a.id, role: UserRole.AGENCY })))
            );
        }

        if (roleSet.has(UserRole.AGENT)) {
            promises.push(
                this.agentService.findAllIds().then((agents) => agents.map((a) => ({ id: a.id, role: UserRole.AGENT })))
            );
        }

        const results = await Promise.all(promises);
        return results.flat();
    }

    async getMyNotifications(userId: string, userType: UserRole, limit: number, offset: number) {
        this.logger.log(`Fetching notifications for ${userType} ${userId}`);
        try {
            return await this.notificationRepository.findByUserIdAndType(userId, userType, limit, offset);
        } catch (error) {
            this.logger.error(`Failed to get notifications: ${error.message}`, error.stack);
            throw new BadRequestException('Failed to get notifications');
        }
    }

    async readNotification(id: string, userId: string, userType: UserRole): Promise<NotificationEntity | undefined> {
        this.logger.log(`Marking notification ${id} as read for ${userType} ${userId}`);

        try {
            const notification = await this.notificationRepository.findByIdAndUser(id, userId, userType);
            if (!notification) {
                return undefined; // No notifications
            }
            if (notification.read) {
                return notification;
            }
            notification.read = true;
            return await this.notificationRepository.save(notification);
        } catch (error) {
            this.logger.error(`Failed to read notification ${id}: ${error.message}`, error.stack);
            throw new BadRequestException(error.message || 'Failed to read notification');
        }
    }

    async markAllAsRead(userId: string, userType: UserRole): Promise<void> {
        this.logger.log(`Marking all notifications as read for ${userType} ${userId}`);

        try {
            await this.notificationRepository.markAllAsReadForUser(userId, userType);
        } catch (error) {
            this.logger.error(`Failed to mark all notifications as read: ${error.message}`, error.stack);
            throw new BadRequestException('Failed to mark all notifications as read');
        }
    }

    async getUnreadCount(userId: string, userType: UserRole): Promise<number> {
        this.logger.log(`Getting unread notification count for ${userType} ${userId}`);
        try {
            return await this.notificationRepository.countUnreadForUser(userId, userType);
        } catch (error) {
            this.logger.error(`Failed to get unread notification count: ${error.message}`, error.stack);
            throw new BadRequestException('Failed to get unread notification count');
        }
    }

    async deleteNotification(id: string, userId: string, userType: UserRole): Promise<boolean> {
        this.logger.log(`Deleting notification ${id} for ${userType} ${userId}`);
        try {
            return await this.notificationRepository.deleteNotificationForUser(id, userId, userType);
        } catch (error) {
            this.logger.error(`Failed to delete notification: ${error.message}`, error.stack);
            throw new BadRequestException('Failed to delete notification');
        }
    }

    async clearAllNotifications(userId: string, userType: UserRole): Promise<void> {
        this.logger.log(`Clearing all notifications for ${userType} ${userId}`);
        try {
            await this.notificationRepository.deleteAllForUser(userId, userType);
        } catch (error) {
            this.logger.error(`Failed to clear all notifications: ${error.message}`, error.stack);
            throw new BadRequestException('Failed to clear all notifications');
        }
    }

    async getPendingTransactionCounts(): Promise<PendingTransactionCounts> {
        const counts = await this.transactionService.countPendingByGateway();

        const payload: PendingTransactionCounts = {
            manual: 0,
            wallet: 0,
            esewa: 0,
            connectIps: 0,
            manualLatestAt: null,
            walletLatestAt: null,
            esewaLatestAt: null,
            connectIpsLatestAt: null,
        };

        for (const { gateway, count, latestAt } of counts) {
            if (gateway === PaymentGateway.MANUAL) {
                payload.manual = count;
                payload.manualLatestAt = latestAt;
            } else if (gateway === PaymentGateway.WALLET) {
                payload.wallet = count;
                payload.walletLatestAt = latestAt;
            } else if (gateway === PaymentGateway.ESEWA) {
                payload.esewa = count;
                payload.esewaLatestAt = latestAt;
            } else if (gateway === PaymentGateway.CONNECT_IPS) {
                payload.connectIps = count;
                payload.connectIpsLatestAt = latestAt;
            }
        }

        return payload;
    }
}
