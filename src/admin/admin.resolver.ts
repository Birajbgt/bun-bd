import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { AdminEntity } from '@/admin/admin.entity';
import { AdminService } from '@/admin/admin.service';
import { CreateSubAdminRequest, CreateSubAdminResponse } from '@/admin/admin.schema';
import { InternalServerErrorException, Logger } from '@nestjs/common';

@Resolver(() => AdminEntity)
export class AdminResolver {
    private readonly logger = new Logger(AdminResolver.name);

    constructor(private readonly service: AdminService) {}

    @Mutation(() => CreateSubAdminResponse)
    async createSubAdmin(@Args('input') input: CreateSubAdminRequest): Promise<CreateSubAdminResponse> {
        try {
            const id = await this.service.createSubAdmin(input);
            return {
                success: true,
                message: 'Sub Admin created successfully',
                id: id,
            };
        } catch (error) {
            this.logger.error('Error creating sub-admin:', error);
            throw new InternalServerErrorException('Could not create sub-admin');
        }
    }
}
