import { Injectable, Logger, BadRequestException, Inject } from '@nestjs/common';
import { NotificationRepository } from '@/notification/notification.repository';
import { CreateNotificationInput } from '@/notification/notification.schema';
import { PubSubEngine } from 'graphql-subscriptions';
import { NOTIFICATION_ADDED } from '@/notification/notification.constants';
import { UserRole } from '@/common/enum/user.enum';
import { NotificationEntity } from '@/notification/notification.entity';
import { PUB_SUB } from '@/notification/notification.module';

@Injectable()
export class NotificationService {
    private readonly logger = new Logger(NotificationService.name);

    constructor(
        private readonly notificationRepository: NotificationRepository,
        @Inject(PUB_SUB) private readonly pubSub: PubSubEngine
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

    async getMyNotifications(userId: string, userType: UserRole, limit: number, offset: number) {
        this.logger.log(`Fetching notifications for ${userType} ${userId}`);
        try {
            const { data, total } = await this.notificationRepository.findByUserIdAndType(
                userId,
                userType,
                limit,
                offset
            );
            return { data, total };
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
            const result = await this.notificationRepository.save(notification);
            return result;
        } catch (error) {
            this.logger.error(`Failed to read notification ${id}: ${error.message}`, error.stack);
            throw new BadRequestException(error.message || 'Failed to read notification');
        }
    }
}
