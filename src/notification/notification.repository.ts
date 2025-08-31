import { Injectable, Logger } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { NotificationEntity } from '@/notification/notification.entity';
import { CreateNotificationInput } from '@/notification/notification.schema';
import { UserRole } from '@/common/enum/user.enum';

@Injectable()
export class NotificationRepository extends Repository<NotificationEntity> {
    private readonly logger = new Logger(NotificationRepository.name);

    constructor(private dataSource: DataSource) {
        super(NotificationEntity, dataSource.createEntityManager());
    }

    async createNotification(createNotificationInput: CreateNotificationInput): Promise<NotificationEntity> {
        try {
            const notification = this.create(createNotificationInput);
            return await this.save(notification);
        } catch (error) {
            this.logger.error(`Error creating notification: ${error.message}`, error.stack);
            throw error;
        }
    }

    async createManyNotifications(inputs: CreateNotificationInput[]): Promise<NotificationEntity[]> {
        try {
            const notifications = this.create(inputs);
            return await this.save(notifications);
        } catch (error) {
            this.logger.error(`Error creating many notifications: ${error.message}`, error.stack);
            throw error;
        }
    }

    async findByUserIdAndType(userId: string, userType: UserRole, limit: number, offset: number) {
        try {
            return await this.findAndCount({
                where: { userId, userType },
                order: { createdAt: 'DESC' },
                take: limit,
                skip: offset,
            });
        } catch (error) {
            this.logger.error(`Error finding notifications for user ${userId}: ${error.message}`, error.stack);
            throw error;
        }
    }

    async findByIdAndUser(id: string, userId: string, userType: UserRole): Promise<NotificationEntity | null> {
        try {
            return await this.findOne({ where: { id, userId, userType } });
        } catch (error) {
            this.logger.error(`Error finding notification ${id} for user ${userId}: ${error.message}`, error.stack);
            throw error;
        }
    }

    async markAllAsReadForUser(userId: string, userType: UserRole): Promise<void> {
        try {
            await this.update({ userId, userType, read: false }, { read: true });
        } catch (error) {
            this.logger.error(
                `Error marking all notifications as read for user ${userId}: ${error.message}`,
                error.stack
            );
            throw error;
        }
    }

    async countUnreadForUser(userId: string, userType: UserRole): Promise<number> {
        try {
            return await this.count({ where: { userId, userType, read: false } });
        } catch (error) {
            this.logger.error(`Error counting unread notifications for user ${userId}: ${error.message}`, error.stack);
            throw error;
        }
    }

    async deleteNotificationForUser(id: string, userId: string, userType: UserRole): Promise<boolean> {
        try {
            const result = await this.delete({ id, userId, userType });
            return !!result.affected;
        } catch (error) {
            this.logger.error(`Error deleting notification ${id} for user ${userId}: ${error.message}`, error.stack);
            throw error;
        }
    }

    async deleteAllForUser(userId: string, userType: UserRole): Promise<void> {
        try {
            await this.delete({ userId, userType });
        } catch (error) {
            this.logger.error(`Error deleting all notifications for user ${userId}: ${error.message}`, error.stack);
            throw error;
        }
    }
}
