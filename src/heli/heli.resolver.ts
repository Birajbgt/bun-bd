import { Args, Mutation, Resolver } from '@nestjs/graphql';
import { Logger } from '@nestjs/common';
import { CommonResponse } from '@/common/schemas/common.schema';
import { CreateHeliPackageRequest } from '@/heli/heli.schema';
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
}