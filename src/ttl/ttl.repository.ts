import { Injectable, Logger } from '@nestjs/common';
import { DataSource, DeepPartial } from 'typeorm';
import { TtlEntity } from '@/ttl/ttl.entity';
import { TtlUserRole } from '@/common/enum/pnr.enum';

@Injectable()
export class TtlRepository {
    private readonly logger = new Logger(TtlRepository.name);
    constructor(private readonly dataSource: DataSource) {}

    async createTtl(data: any) {
        try {
            const repo = this.dataSource.getRepository(TtlEntity);
            let ttl: TtlEntity | null = null;

            if (data.assignedTo === TtlUserRole.USER) {
                ttl = await repo.findOne({
                    where: { assignedTo: TtlUserRole.USER },
                });
                if (ttl) {
                    repo.merge(ttl, data);
                } else {
                    ttl = repo.create(data as DeepPartial<TtlEntity>);
                }
            } else if (data.assignedTo === TtlUserRole.AGENCY) {
                ttl = await repo.findOne({
                    where: { assignedTo: TtlUserRole.AGENCY, agencyId: data.agencyId },
                });

                if (ttl) {
                    repo.merge(ttl, data);
                } else {
                    ttl = repo.create(data as DeepPartial<TtlEntity>);
                }
            }
            if (!ttl) {
                throw new Error('Unable to create or update TTL');
            }
            const saved = await repo.save(ttl);
            if (saved.assignedTo === TtlUserRole.USER) {
                const { agencyId, ...rest } = saved;
                return rest;
            }
            return saved;
        } catch (error) {
            this.logger.error('Error creating/updating TTL:', error);
            throw error;
        }
    }
    async deleteTtlById(id: string) {
        try {
            const repo = this.dataSource.getRepository(TtlEntity);

            const result = await repo.delete(id);

            return {
                success: result.affected && result.affected > 0,
                message: result.affected && result.affected > 0 ? 'TTL deleted successfully' : 'TTL not found',
            };
        } catch (error) {
            this.logger.error(`Error deleting TTL with id ${id}:`, error);
            throw error;
        }
    }
    async getTtl(params: { id?: string; assignedTo?: TtlUserRole; agencyId?: string }) {
        try {
            const repo = this.dataSource.getRepository(TtlEntity);

            const { id, assignedTo, agencyId } = params;

            const where: any = {};

            if (id) {
                where.id = id;
            }

            if (assignedTo) {
                where.assignedTo = assignedTo;
            }

            if (assignedTo === TtlUserRole.AGENCY && agencyId) {
                where.agencyId = agencyId;
            }

            const ttl = await repo.findOne({ where });

            if (!ttl) {
                return null;
            }

            if (ttl.assignedTo === TtlUserRole.USER) {
                const { agencyId, ...rest } = ttl;
                return rest;
            }

            return ttl;
        } catch (error) {
            this.logger.error('Error fetching TTL:', error);
            throw error;
        }
    }
}
