import { Injectable, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { UserEntity } from '@/user/user.entity';
import { Cron, CronExpression } from '@nestjs/schedule';

@Injectable()
export class UnblockService {
    private readonly logger = new Logger(UnblockService.name);

    constructor(private readonly dataSource: DataSource) {}

    async autoUnblockExpired(): Promise<number> {
        try {
            const now = Date.now();

            const usersToUnblock = await this.dataSource
                .getRepository(UserEntity)
                .createQueryBuilder('user')
                .where('user.is_blocked = :isBlocked', { isBlocked: true })
                .andWhere('user.block_expire_timestamp < :now', { now })
                .getMany();

            if (!usersToUnblock.length) {
                this.logger.debug('No expired blocked users found.');
                return 0;
            }

            const userIds = usersToUnblock.map((u) => u.id);

            await this.dataSource
                .getRepository(UserEntity)
                .createQueryBuilder()
                .update(UserEntity)
                .set({ isBlocked: false, blockExpireTimestamp: null })
                .whereInIds(userIds)
                .execute();

            this.logger.debug(`Unblocked ${usersToUnblock.length} users.`);
            return usersToUnblock.length;
        } catch (error) {
            this.logger.error('Error unblocking expired users:', error);
            throw error;
        }
    }

    @Cron(CronExpression.EVERY_12_HOURS)
    async handleCron() {
        const count = await this.autoUnblockExpired();
        this.logger.log(`Cron executed: ${count} accounts unblocked`);
    }
}
