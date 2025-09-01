import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { CreateDiscountRequest } from '@/discount/discount.schema';
import { Discount } from '@/discount/discount.entity';

@Injectable()
export class DiscountRepository {
    constructor(private readonly dataSource: DataSource) {}

    async createDiscount(input: CreateDiscountRequest): Promise<Discount> {
        const repo = this.dataSource.getRepository(Discount);

        const discount = repo.create({
            airline: input.airline,
            code: input.code,
            discountPercentage: input.discountPercentage ?? 0,
        });

        return await repo.save(discount);
    }
    async getById(id: string): Promise<Discount | null> {
        const repo = this.dataSource.getRepository(Discount);

        return await repo.findOneBy({ id });
    }

    async getAll(limit: number, offset: number): Promise<{ discounts: Discount[]; total: number }> {
        const repo = this.dataSource.getRepository(Discount);
        const [discounts, total] = await repo.findAndCount({
            skip: offset,
            take: limit,
            order: { createdAt: 'DESC' },
        });
        return { discounts, total };
    }
    async updateDiscount(id: string, updateData: Partial<Discount>) {
        console.log('Updating discount', id, updateData);
        const repo = this.dataSource.getRepository(Discount);

        const discount = await repo.findOneBy({ id });
        if (!discount) return null;

        if (updateData.discountPercentage !== undefined) {
            discount.discountPercentage = updateData.discountPercentage;
        }
        return await repo.save(discount);
    }
}
