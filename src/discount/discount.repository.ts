import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { CreateDiscountRequest } from '@/discount/discount.schema';
import { Discount } from '@/discount/discount.entity';
import { Commission } from '@/commission/commission.entity';

@Injectable()
export class DiscountRepository {
    constructor(private readonly dataSource: DataSource) {}

    async createOrUpdateDiscount(input: CreateDiscountRequest): Promise<Discount> {
        const discountRepo = this.dataSource.getRepository(Discount);
        const commissionRepo = this.dataSource.getRepository(Commission);

        const commission = await commissionRepo.findOne({
            where: {
                airline: input.airline,
                code: input.code,
            },
        });

        if (!commission) {
            throw new Error('Commission record not found for the given airline and code');
        }

        if (input.discountPercentage > commission.commissionPercentage) {
            throw new Error('Discount percentage cannot be greater than commission percentage');
        }

        let discount = await discountRepo.findOne({
            where: {
                airline: input.airline,
                code: input.code,
            },
        });

        if (discount) {
            discount.discountPercentage = input.discountPercentage;
            discount = await discountRepo.save(discount);
            return discount;
        }

        discount = discountRepo.create(input);
        await discountRepo.save(discount);

        commission.discount = discount.id;
        await commissionRepo.save(commission);

        return discount;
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
}
