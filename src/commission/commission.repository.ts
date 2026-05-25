import { Injectable } from '@nestjs/common';
import { DataSource, DeepPartial, IsNull } from 'typeorm';
import { Commission } from '@/commission/commission.entity';
import { CreateCommissionRequest } from '@/commission/commission.schema';

@Injectable()
export class CommissionRepository {
    constructor(private readonly dataSource: DataSource) {}

    async findDuplicate(
        airline: string,
        code: string,
        departure?: string | null,
        arrival?: string | null
    ): Promise<Commission | null> {
        const repo = this.dataSource.getRepository(Commission);

        return await repo.findOne({
            where: {
                airline,
                code,
                departure: departure ?? IsNull(),
                arrival: arrival ?? IsNull(),
            },
        });
    }

    async createCommission(input: CreateCommissionRequest): Promise<Commission> {
        const repo = this.dataSource.getRepository(Commission);

        const existing = await this.findDuplicate(input.airline, input.code, input.departure, input.arrival);

        if (existing) {
            throw new Error(
                `Commission already exists for airline "${input.airline}" with departure "${input.departure ?? 'ANY'}" and arrival "${input.arrival ?? 'ANY'}"`
            );
        }

        const commission = repo.create({
            airline: input.airline,
            code: input.code,
            commissionPercentage: input.commissionPercentage ?? 0,
            ktmOriginPercentage: input.ktmOriginPercentage ?? null,
            departure: input.departure ?? null,
            arrival: input.arrival ?? null,
        } as DeepPartial<Commission>);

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
        const repo = this.dataSource.getRepository(Commission);

        const commission = await repo.findOneBy({ id });
        if (!commission) return null;

        Object.assign(commission, {
            ...updateData,
        });

        return await repo.save(commission);
    }
}
