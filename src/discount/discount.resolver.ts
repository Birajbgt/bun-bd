import { Resolver, Query, Mutation, Args } from '@nestjs/graphql';
import { DiscountService } from '@/discount/discount.service';
import {
    CreateDiscountRequest,
    CreateDiscountResponse,
    GetAllDiscountsResponse,
    GetDiscountByIdResponse,
} from '@/discount/discount.schema';
import { Logger, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';

@Resolver()
@UseGuards(JwtAuthGuard)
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
}
