import { Injectable, Logger } from '@nestjs/common';
import { DiscountRepository } from '@/discount/discount.repository';
import { Discount } from '@/discount/discount.entity';
import { CreateDiscountRequest, UpdateDiscountRequest } from '@/discount/discount.schema';

@Injectable()
export class DiscountService {
    private logger = new Logger(DiscountService.name);
    constructor(private readonly repo: DiscountRepository) {}
    async createDiscount(input: CreateDiscountRequest): Promise<Discount> {
        try {
            return await this.repo.createDiscount(input);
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

    async updateDiscount(id: string, updateData: Partial<Omit<UpdateDiscountRequest, 'id'>>) {
        this.logger.debug('Updating discount', { id, ...updateData });
        try {
            return await this.repo.updateDiscount(id, updateData);
        } catch (error) {
            this.logger.error(error);
            throw error;
        }
    }
}
