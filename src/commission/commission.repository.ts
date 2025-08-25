import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { Commission } from './commission.entity';
import { CreateCommissionRequest } from './commission.schema';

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
}
