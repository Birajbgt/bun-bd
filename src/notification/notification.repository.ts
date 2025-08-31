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
            const result = await this.save(notification);
            return result;
        } catch (error) {
            this.logger.error(`Error creating notification: ${error.message}`, error.stack);
            throw error;
        }
    }

    async findByUserIdAndType(userId: string, userType: UserRole, limit: number, offset: number) {
        try {
            const [data, total] = await this.findAndCount({
                where: { userId, userType },
                order: { createdAt: 'DESC' },
                take: limit,
                skip: offset,
            });
            return { data, total };
        } catch (error) {
            this.logger.error(`Error finding notifications for user ${userId}: ${error.message}`, error.stack);
            throw error;
        }
    }

    async findByIdAndUser(id: string, userId: string, userType: UserRole) {
        try {
            const result = await this.findOne({
                where: { id, userId, userType },
            });
            return result || null;
        } catch (error) {
            this.logger.error(`Error finding notification ${id} for user ${userId}: ${error.message}`, error.stack);
            throw error;
        }
    }
}
