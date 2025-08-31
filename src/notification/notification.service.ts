import { Injectable, Logger, BadRequestException, Inject, forwardRef } from '@nestjs/common';
import { NotificationRepository } from '@/notification/notification.repository';
import { CreateNotificationInput, BroadcastNotificationInput } from '@/notification/notification.schema';
import { PubSubEngine } from 'graphql-subscriptions';
import { NOTIFICATION_ADDED } from '@/notification/notification.constants';
import { UserRole } from '@/common/enum/user.enum';
import { NotificationEntity } from '@/notification/notification.entity';
import { PUB_SUB } from '@/notification/notification.module';
import { UserRepository } from '@/user/user.repository';
import { AdminRepository } from '@/admin/admin.repository';
import { AgencyRepository } from '@/agency/agency.repository';
import { AgentRepository } from '@/agent/agent.repository';

@Injectable()
export class NotificationService {
    private readonly logger = new Logger(NotificationService.name);

    constructor(
        private readonly notificationRepository: NotificationRepository,
        @Inject(PUB_SUB) private readonly pubSub: PubSubEngine,
        @Inject(forwardRef(() => UserRepository))
        private readonly userRepository: UserRepository,
        @Inject(forwardRef(() => AdminRepository))
        private readonly adminRepository: AdminRepository,
        @Inject(forwardRef(() => AgencyRepository))
        private readonly agencyRepository: AgencyRepository,
        @Inject(forwardRef(() => AgentRepository))
        private readonly agentRepository: AgentRepository
    ) {}

    async sendNotification(input: CreateNotificationInput): Promise<NotificationEntity> {
        this.logger.log(`Sending notification to ${input.userType} ${input.userId}`);
        try {
            const notification = await this.notificationRepository.createNotification(input);
            await this.pubSub.publish(NOTIFICATION_ADDED, {
                notificationAdded: notification,
            });
            return notification;
        } catch (error) {
            this.logger.error(`Failed to send notification: ${error.message}`, error.stack);
            throw new BadRequestException('Failed to send notification');
        }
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
                await this.pubSub.publish(NOTIFICATION_ADDED, {
                    notificationAdded: notification,
                });
            }
        } catch (error) {
            this.logger.error(`Failed to broadcast notification: ${error.message}`, error.stack);
            throw new BadRequestException('Failed to broadcast notification');
        }
    }

    private async getUserIdsForRoles(roles: UserRole[]): Promise<{ id: string; role: UserRole }[]> {
        let userIds: { id: string; role: UserRole }[] = [];

        if (roles.includes(UserRole.USER)) {
            const users = await this.userRepository.findAllIds();
            userIds = userIds.concat(users.map((u) => ({ id: u.id, role: UserRole.USER })));
        }
        if (roles.includes(UserRole.ADMIN)) {
            const admins = await this.adminRepository.findAllIds();
            userIds = userIds.concat(admins.map((a) => ({ id: a.id, role: UserRole.ADMIN })));
        }
        if (roles.includes(UserRole.AGENCY)) {
            const agencies = await this.agencyRepository.findAllIds();
            userIds = userIds.concat(agencies.map((a) => ({ id: a.id, role: UserRole.AGENCY })));
        }
        if (roles.includes(UserRole.AGENT)) {
            const agents = await this.agentRepository.findAllIds();
            userIds = userIds.concat(agents.map((a) => ({ id: a.id, role: UserRole.AGENT })));
        }

        return userIds;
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

    async readNotification(id: string, userId: string, userType: UserRole): Promise<NotificationEntity> {
        this.logger.log(`Marking notification ${id} as read for ${userType} ${userId}`);
        try {
            const notification = await this.notificationRepository.findByIdAndUser(id, userId, userType);
            if (!notification) {
                throw new BadRequestException('Notification not found.');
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
}
