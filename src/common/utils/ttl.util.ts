import { Injectable, Logger } from '@nestjs/common';
import { UserTokenPayload } from '@/common/utils/token.util';
import { TtlService } from '@/ttl/ttl.service';
import { TtlUserRole } from '@/common/enum/pnr.enum';

@Injectable()
export class TtlUtil {
    private readonly logger = new Logger(TtlUtil.name);

    constructor() {}

    async asignTtl(user: UserTokenPayload, ttlService: TtlService) {
        let ttl = await ttlService.getTtlByUserToken(user);

        if (!ttl) {
            ttl = {
                assignedTo: TtlUserRole.USER,
                timeLimit: 30,
                id: 'default',
                createdAt: Date.now(),
                updatedAt: Date.now(),
            };
        }
        this.startTtlTimer(user.id, ttl.timeLimit);
        return ttl;
    }

    private startTtlTimer(userId: string, timeLimit: number) {
        this.logger.log(`Starting TTL for user ${userId} with limit ${timeLimit}s`);

        setTimeout(() => {
            this.logger.log(`TTL expired for user ${userId} ✅ done`);
        }, timeLimit * 1000);
    }
}
