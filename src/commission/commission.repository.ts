import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { Commission } from '@/commission/commission.entity';
import { CreateCommissionRequest } from '@/commission/commission.schema';

@Injectable()
export class CommissionRepository {
    constructor(private readonly dataSource: DataSource) {}

    async createCommission(input: CreateCommissionRequest): Promise<Commission> {
        const repo = this.dataSource.getRepository(Commission);

        const commission = repo.create({
            airline: input.airline,
            code: input.code,
            commissionPercentage: input.commissionPercentage ?? 0,
            ktmOriginPercentage: input.ktmOriginPercentage,
        });

        return await repo.save(commission);
    }

    async getById(id: string): Promise<Commission | null> {
        const repo = this.dataSource.getRepository(Commission);

        return await repo.findOneBy({ id });
    }

    async getAll(limit: number, offset: number): Promise<{ commissions: Commission[]; total: number }> {
        const repo = this.dataSource.getRepository(Commission);
        const [commissions, total] = await repo.findAndCount({
            skip: offset,
            take: limit,
            order: { createdAt: 'DESC' },
        });
        return { commissions, total };
    }
    async updateCommission(id: string, updateData: Partial<Commission>) {
        console.log('Updating commission', id, updateData);
        const repo = this.dataSource.getRepository(Commission);

        const commission = await repo.findOneBy({ id });
        if (!commission) return null;

        if (updateData.commissionPercentage !== undefined) {
            commission.commissionPercentage = updateData.commissionPercentage;
        }
        if (updateData.ktmOriginPercentage !== undefined) {
            commission.ktmOriginPercentage = updateData.ktmOriginPercentage;
        }
        return await repo.save(commission);
    }
}
