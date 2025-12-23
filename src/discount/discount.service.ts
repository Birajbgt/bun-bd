import { Injectable, Logger } from '@nestjs/common';
import { DiscountRepository } from '@/discount/discount.repository';
import { Discount } from '@/discount/discount.entity';
import { CreateDiscountRequest } from '@/discount/discount.schema';
import { CacheUtil } from '@/common/utils/cache.utils';

@Injectable()
export class DiscountService {
    private logger = new Logger(DiscountService.name);
    constructor(
        private readonly repo: DiscountRepository,
        private readonly CacheUtil: CacheUtil
    ) {}
    async createDiscount(input: CreateDiscountRequest): Promise<Discount> {
        try {
            const res = await this.repo.createOrUpdateDiscount(input);
            await this.CacheUtil.clearBfmCache();
            return res;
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
