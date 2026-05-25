import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { CreateDiscountRequest } from '@/discount/discount.schema';
import { Discount } from '@/discount/discount.entity';

@Injectable()
export class DiscountRepository {
    constructor(private readonly dataSource: DataSource) {}

    async createOrUpdateDiscount(input: CreateDiscountRequest): Promise<Discount> {
        const discountRepo = this.dataSource.getRepository(Discount);

        let discount = await discountRepo.findOne({
            where: {
                airline: input.airline,
                code: input.code,
                departure: input.departure,
                arrival: input.arrival,
            },
        });

        if (discount) {
            discount.markupPercentage = input.discountPercentage;
            return await discountRepo.save(discount);
        }

        const newDiscount = discountRepo.create({
            airline: input.airline,
            code: input.code,
            departure: input.departure,
            arrival: input.arrival,
            markupPercentage: input.discountPercentage,
        });

        return await discountRepo.save(newDiscount);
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
