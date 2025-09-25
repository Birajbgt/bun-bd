import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { CreateHelpSupport } from '@/help-support/help-support.schema';
import { HelpSupportEntity } from '@/help-support/help-support.entity';
import { UserRole } from '@/common/enum/user.enum';
import { StatusEnum } from '@/common/enum/help-support.enum';

@Injectable()
export class HelpSupportRepository {
    constructor(private readonly dataSource: DataSource) {}

    async createHelpSupport(input: CreateHelpSupport, userId: string, role: UserRole): Promise<HelpSupportEntity> {
        try {
            const repo = this.dataSource.getRepository(HelpSupportEntity);

            const helpSupport = repo.create({
                ...input,
                createdBy: userId,
                createdByRole: role,
            });

            return await repo.save(helpSupport);
        } catch (error) {
            throw error;
        }
    }
    async getAll(userId: string, role: UserRole, offset: number, limit: number) {
        const repo = this.dataSource.getRepository(HelpSupportEntity);
        const skip = (offset - 1) * limit;

        const query = repo
            .createQueryBuilder('help_support')
            .orderBy('help_support.createdAt', 'DESC')
            .skip(skip)
            .take(limit);

        if (role !== UserRole.ADMIN) {
            query.where('help_support.createdBy = :userId', { userId });
        }

        const [data, total] = await query.getManyAndCount();

        return {
            data,
            total,
            offset,
            limit,
        };
    }
    async getById(id: string, userId: string, role: UserRole): Promise<HelpSupportEntity> {
        const repo = this.dataSource.getRepository(HelpSupportEntity);

        let where: any = { id };
        if (role !== UserRole.ADMIN) {
            where.createdBy = userId;
        }

        const entity = await repo.findOne({ where });

        if (!entity) {
            throw new Error(`Help support with id ${id} not found`);
        }

        return entity;
    }

    async deleteById(id: string, userId: string, role: UserRole): Promise<boolean> {
        const repo = this.dataSource.getRepository(HelpSupportEntity);
        const entity = await repo.findOne({ where: { id } });

        if (!entity) {
            throw new Error(`Help support with id ${id} not found`);
        }

        if (role !== UserRole.ADMIN && entity.createdBy !== userId) {
            throw new Error('You are not allowed to delete this record');
        }

        const result = await repo.delete(id);
        return (result.affected ?? 0) > 0;
    }

    async updateStatus(id: string, status: StatusEnum): Promise<HelpSupportEntity> {
        const repo = this.dataSource.getRepository(HelpSupportEntity);
        const entity = await repo.findOne({ where: { id } });

        if (!entity) {
            throw new Error(`Help support with id ${id} not found`);
        }

        entity.status = status;
        return await repo.save(entity);
    }
}
