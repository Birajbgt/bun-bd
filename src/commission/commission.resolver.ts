import { Resolver, Query, Mutation, Args } from '@nestjs/graphql';
import { CommissionService } from '@/commission/commission.service';
import {
    CreateCommissionRequest,
    CreateCommissionResponse,
    GetAllCommissionsResponse,
    GetCommissionByIdResponse,
    UpdateCommissionRequest,
    UpdateCommissionResponse,
} from '@/commission/commission.schema';
import { Logger, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { RequiredPermissions } from '@/permissions/permissions.decorator';
import { Permissions } from '@/permissions/permissions.constants';

@Resolver()
@UseGuards(JwtAuthGuard)
export class CommissionResolver {
    private readonly logger = new Logger(CommissionResolver.name);
    constructor(private readonly service: CommissionService) {}

    @Mutation(() => CreateCommissionResponse)
    @RequiredPermissions(Permissions.COMMISSION_CREATE)
    async createCommission(@Args('input') input: CreateCommissionRequest): Promise<CreateCommissionResponse> {
        const commission = await this.service.createCommission(input);
        return {
            success: true,
            message: 'Commission created successfully',
            id: commission.id,
        };
    }

    @Query(() => GetCommissionByIdResponse)
    @RequiredPermissions(Permissions.COMMISSION_READ)
    async getCommissionById(@Args('id') id: string): Promise<GetCommissionByIdResponse> {
        const commission = await this.service.getById(id);
        return {
            success: true,
            message: commission ? 'Commission fetched successfully' : 'Commission not found',
            commission: commission ?? undefined,
        };
    }

    @Query(() => GetAllCommissionsResponse)
    @RequiredPermissions(Permissions.COMMISSION_READ)
    async getAllCommissions(
        @Args('limit', { type: () => Number, nullable: true }) limit = 10,
        @Args('offset', { type: () => Number, nullable: true }) offset = 0
    ): Promise<GetAllCommissionsResponse> {
        const { commissions, total } = await this.service.getAll(limit, offset);
        return {
            success: true,
            message: 'Commissions fetched successfully',
            commissions,
            total,
        };
    }

    @Mutation(() => UpdateCommissionResponse)
    @RequiredPermissions(Permissions.COMMISSION_UPDATE)
    async updateCommission(@Args('input') input: UpdateCommissionRequest) {
        this.logger.log('Updating commission', input);

        try {
            const { id, ...updateData } = input;
            const commission = await this.service.updateCommission(id, updateData);
            if (!commission) {
                return {
                    success: false,
                    message: 'Commission not found',
                };
            }
            return {
                success: true,
                message: 'Commission updated successfully',
            };
        } catch (error) {
            this.logger.error('Error in updateCommission', error);
            return {
                success: false,
                message: error.message || 'Failed to update commission',
            };
        }
    }
}
