import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { Logger } from '@nestjs/common';
import { CommonResponse } from '@/common/schemas/common.schema';
import { CreateHeliPackageRequest, GetAllHeliPackageResponse, GetHeliPackageByIdResponse } from '@/heli/heli.schema';
import { HeliService } from '@/heli/heli.service';

@Resolver()
export class HeliResolver {
    private readonly logger = new Logger(HeliResolver.name);

    constructor(private readonly service: HeliService) {}
    @Mutation(() => CommonResponse)
    async createHeliPackage(@Args('input') input: CreateHeliPackageRequest): Promise<CommonResponse> {
        await this.service.createHeliPackage(input);
        return {
            success: true,
            message: 'Heli Package  created successfully',
        };
    }

    @Query(() => GetHeliPackageByIdResponse)
    async getContactById(@Args('id') id: string): Promise<GetHeliPackageByIdResponse> {
        const heliPackage = await this.service.getById(id);
        return {
            success: true,
            message: heliPackage ? 'Heli Package fetched successfully' : 'Package not found',
            package: heliPackage ?? undefined,
        };
    }
    @Query(() => GetAllHeliPackageResponse)
    async getAllContact(
        @Args('limit', { type: () => Number, nullable: true }) limit = 10,
        @Args('offset', { type: () => Number, nullable: true }) offset = 0
    ): Promise<GetAllHeliPackageResponse> {
        const { packages, total } = await this.service.getAll(limit, offset);
        return {
            success: true,
            message: 'Heli Package fetched successfully',
            packages,
            total,
        };
    }
}
