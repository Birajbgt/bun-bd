import { Injectable, Logger } from '@nestjs/common';
import { DiscountRepository } from '@/discount/discount.repository';
import { Discount } from '@/discount/discount.entity';
import { CreateDiscountRequest } from '@/discount/discount.schema';

@Injectable()
export class DiscountService {
    private logger = new Logger(DiscountService.name);
    constructor(private readonly repo: DiscountRepository) {}
    async createDiscount(input: CreateDiscountRequest): Promise<Discount> {
        try {
            return await this.repo.createOrUpdateDiscount(input);
        } catch (error) {
            this.logger.error(error);
            throw error;
        }
    }

    async getById(id: string): Promise<Discount | null> {
        try {
            return await this.repo.getById(id);
        } catch (error) {
            this.logger.error(error);
            throw error;
        }
    }

    async getAll(limit: number, offset: number): Promise<{ discounts: Discount[]; total: number }> {
        try {
            return await this.repo.getAll(limit, offset);
        } catch (error) {
            this.logger.error(error);
            throw error;
        }
    }
}
