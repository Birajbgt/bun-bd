import { Resolver, Query, Mutation, Args } from '@nestjs/graphql';
import { CommissionService } from './commission.service';
import { Commission } from './commission.entity';
import {
    CreateCommissionRequest,
    CreateCommissionResponse,
    GetAllCommissionsResponse,
    GetCommissionByIdResponse,
} from './commission.schema';

@Resolver(() => Commission)
export class CommissionResolver {
    constructor(private readonly service: CommissionService) {}

    @Mutation(() => CreateCommissionResponse)
    async createCommission(@Args('input') input: CreateCommissionRequest): Promise<CreateCommissionResponse> {
        const commission = await this.service.createCommission(input);
        return {
            success: true,
            message: 'Commission created successfully',
            id: commission.id,
        };
    }

    @Query(() => GetCommissionByIdResponse)
    async getCommissionById(
        @Args('id') id: string,
    ): Promise<GetCommissionByIdResponse> {
        const commission = await this.service.getById(id);
        return {
            success: true,
            message: commission ? 'Commission fetched successfully' : 'Commission not found',
            commission: commission ?? undefined, // convert null to undefined
        };
    }


    // ------------------------
    // Get all commissions
    // ------------------------
    @Query(() => GetAllCommissionsResponse)
    async getAllCommissions(
        @Args('limit', { type: () => Number, nullable: true }) limit = 10,
        @Args('offset', { type: () => Number, nullable: true }) offset = 0,
    ): Promise<GetAllCommissionsResponse> {
        const { commissions, total } = await this.service.getAll(limit, offset);
        return {
            success: true,
            message: 'Commissions fetched successfully',
            commissions,
            total,
        };
    }
}
