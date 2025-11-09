import { Injectable, Logger } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { UserEntity } from '@/user/user.entity';
import { AdminEntity } from '@/admin/admin.entity';
import { AgentEntity } from '@/agent/agent.entity';
import { AgencyEntity } from '@/agency/agency.entity';
import { Cron, CronExpression } from '@nestjs/schedule';

@Injectable()
export class UnblockService {
    private readonly logger = new Logger(UnblockService.name);

    constructor(private readonly dataSource: DataSource) {}

    @Cron(CronExpression.EVERY_5_MINUTES)
    async autoUnblockExpired(): Promise<void> {
        const currentTimestamp = Date.now();
        let totalUnblocked = 0;

        const repos: Repository<any>[] = [
            this.dataSource.getRepository(UserEntity),
            this.dataSource.getRepository(AdminEntity),
            this.dataSource.getRepository(AgentEntity),
            this.dataSource.getRepository(AgencyEntity),
        ];

        for (const repo of repos) {
            // repo.find() is typed correctly → no `any`
            const blocked = await repo.find({
                where: { isBlocked: true },
            });

            const toUnblock = blocked.filter(
                (record) => record.blockExpireTimestamp && currentTimestamp > record.blockExpireTimestamp
            );

            for (const entity of toUnblock) {
                entity.isBlocked = false;
                entity.blockExpireTimestamp = null;
                await repo.save(entity);
                totalUnblocked++;
            }
        }

        this.logger.log(
            totalUnblocked > 0
                ? `✅ Unblocked ${totalUnblocked} accounts automatically.`
                : '⏳ Checked: No accounts required unblocking.'
        );
    }
}
