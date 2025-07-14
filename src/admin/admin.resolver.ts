import { Args, Mutation, Resolver } from '@nestjs/graphql';
import { AdminEntity } from '@/admin/admin.entity';
import { AdminService } from '@/admin/admin.service';
import { CreateAgencyRequest, CreateSubAdminResponse } from '@/admin/admin.schema';

@Resolver(() => AdminEntity)
export class AdminResolver {
    constructor(private readonly service: AdminService) {}

    @Mutation(() => CreateSubAdminResponse)
    async createSubAdmin(@Args('input') input: CreateAgencyRequest): Promise<CreateSubAdminResponse> {
        const admin = await this.service.createSubAdmin(input);
        return {
            success: true,
            message: 'Sub Admin created successfully',
            id: admin.id,
        };
    }
}
