import { Resolver, Query, Mutation, Args } from '@nestjs/graphql';
import { DiscountService } from '@/discount/discount.service';
import {
    CreateDiscountRequest,
    CreateDiscountResponse,
    GetAllDiscountsResponse,
    GetDiscountByIdResponse,
    UpdateDiscountRequest,
    UpdateDiscountResponse,
} from '@/discount/discount.schema';
import { Logger } from '@nestjs/common';

@Resolver()
export class DiscountResolver {
    private readonly logger = new Logger(DiscountResolver.name);
    constructor(private readonly service: DiscountService) {}

    @Mutation(() => CreateDiscountResponse)
    async createDiscount(@Args('input') input: CreateDiscountRequest): Promise<CreateDiscountResponse> {
        const discount = await this.service.createDiscount(input);
        return {
            success: true,
            message: 'Discount created successfully',
            id: discount.id,
        };
    }

    @Query(() => GetDiscountByIdResponse)
    async getDiscountById(@Args('id') id: string): Promise<GetDiscountByIdResponse> {
        const discount = await this.service.getById(id);
        return {
            success: true,
            message: discount ? 'Discount fetched successfully' : 'Discount not found',
            discount: discount ?? undefined,
        };
    }

    @Query(() => GetAllDiscountsResponse)
    async getAllDiscounts(
        @Args('limit', { type: () => Number, nullable: true }) limit = 10,
        @Args('offset', { type: () => Number, nullable: true }) offset = 0
    ): Promise<GetAllDiscountsResponse> {
        const { discounts, total } = await this.service.getAll(limit, offset);
        return {
            success: true,
            message: 'Discounts fetched successfully',
            discounts,
            total,
        };
    }

    @Mutation(() => UpdateDiscountResponse)
    async updateDiscount(@Args('input') input: UpdateDiscountRequest) {
        this.logger.log('Updating discount', input);

        try {
            const { id, ...updateData } = input;
            const discount = await this.service.updateDiscount(id, updateData);
            if (!discount) {
                return {
                    success: false,
                    message: 'Discount not found',
                };
            }
            return {
                success: true,
                message: 'Discount updated successfully',
            };
        } catch (error) {
            this.logger.error('Error in updateDiscount', error);
            return {
                success: false,
                message: error.message || 'Failed to update discount',
            };
        }
    }
}
