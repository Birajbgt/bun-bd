import { forwardRef, Inject, Injectable, Logger } from '@nestjs/common';
import { UserTokenPayload } from '@/common/utils/token.util';
import { TtlService } from '@/ttl/ttl.service';
import { PnrStatus, TtlUserRole } from '@/common/enum/pnr.enum';
import { PnrService } from '@/pnr/pnr.service';

export interface TtlTask<DataType = any> {
    id: string;
    data: DataType;
    timeLimit: number;
    callback?: (data: DataType) => Promise<void> | void;
}

@Injectable()
export class TtlUtil {
    private readonly logger = new Logger(TtlUtil.name);

    private ttlTimers: Map<string, NodeJS.Timeout> = new Map();

    constructor(
        @Inject(forwardRef(() => PnrService))
        private readonly pnrService: PnrService
    ) {}
    async assignTtl(user: UserTokenPayload, ttlService: TtlService, pnrId?: string) {
        let ttl;

        try {
            ttl = await ttlService.getTtlByUserToken(user);
        } catch (error) {
            this.logger.error(`Error fetching TTL for user ${user.id}:`, error);

            ttl = {
                assignedTo: TtlUserRole.USER,
                timeLimit: 5,
                id: pnrId || user.id,
                createdAt: Date.now(),
                updatedAt: Date.now(),
            };
        }
        if (!ttl) {
            ttl = {
                assignedTo: TtlUserRole.USER,
                timeLimit: 5,
                id: pnrId || user.id,
                createdAt: Date.now(),
                updatedAt: Date.now(),
            };
        }
        const givenTtlTimestamp = Date.now() + ttl.timeLimit * 60 * 1000;
        if (pnrId) {
            await this.pnrService.updateGivenTtl(pnrId, givenTtlTimestamp);
        }

        this.startTtlTimer({
            id: pnrId || user.id,
            data: { user, pnrId },
            timeLimit: ttl.timeLimit,
            callback: async (data) => {
                console.log('data', data);
                if (data.pnrId) {
                    console.log(data.pnrId);
                    try {
                        const pnrWrapper = await ttlService.getPnrStatusById(data.pnrId);
                        const pnr = pnrWrapper.data?.[0];

                        if (!pnr) {
                            this.logger.log(`TTL expired: PNR ${data.pnrId} not found`);
                            return;
                        }

                        switch (pnr.status) {
                            case PnrStatus.ACTIVE:
                                await this.pnrService.deletePnr({ PNR_Id: data.pnrId });
                                this.logger.log(
                                    `TTL expired: Deleted active PNR ${data.pnrId} for user ${data.user.id}`
                                );
                                break;
                            case PnrStatus.BOOKED:
                                this.logger.log(`TTL expired: PNR ${data.pnrId} is already booked ✅`);
                                break;
                            case PnrStatus.CANCELLED:
                                this.logger.log(`TTL expired: PNR ${data.pnrId} is already cancelled ❌`);
                                break;
                            default:
                                this.logger.log(`TTL expired: PNR ${data.pnrId} has unknown status: ${pnr.status}`);
                        }
                    } catch (error) {
                        this.logger.error(`Failed to process PNR ${data.pnrId}:`, error);
                    }
                } else {
                    this.logger.log(`TTL expired for user ${data.user.id} ✅`);
                }
            },
        });

        return ttl;
    }

    startTtlTimer<DataType>(task: TtlTask<DataType>) {
        if (this.ttlTimers.has(task.id)) {
            clearTimeout(this.ttlTimers.get(task.id));
            this.ttlTimers.delete(task.id);
            this.logger.log(`Cancelled previous TTL for ${task.id}`);
        }

        this.logger.log(`Starting TTL for ${task.id} with limit ${task.timeLimit}m`);

        const timeoutId = setTimeout(
            async () => {
                try {
                    this.logger.log(`TTL expired for ${task.id} ✅`);
                    if (task.callback) {
                        await task.callback(task.data);
                    }
                } catch (error) {
                    this.logger.error(`Error executing TTL callback for ${task.id}:`, error);
                } finally {
                    this.ttlTimers.delete(task.id);
                }
            },
            task.timeLimit * 60 * 1000
        );

        this.ttlTimers.set(task.id, timeoutId);
    }

    cancelTtl(taskId: string): boolean {
        if (this.ttlTimers.has(taskId)) {
            clearTimeout(this.ttlTimers.get(taskId));
            this.ttlTimers.delete(taskId);
            this.logger.log(`Cancelled TTL for ${taskId}`);
            return true;
        }
        return false;
    }

    getActiveTtls(): Array<{ taskId: string; remainingSeconds: number }> {
        const result: Array<{ taskId: string; remainingSeconds: number }> = [];

        for (const [taskId, timeoutId] of this.ttlTimers.entries()) {
            result.push({
                taskId,
                remainingSeconds: this.getTimeoutRemaining(timeoutId) / 1000,
            });
        }

        return result;
    }

    private getTimeoutRemaining(timeoutId: NodeJS.Timeout): number {
        const obj: any = timeoutId;
        if (obj._idleStart && obj._idleTimeout) {
            const elapsed = Date.now() - obj._idleStart;
            return Math.max(0, obj._idleTimeout - elapsed);
        }
        return 0;
    }
}
