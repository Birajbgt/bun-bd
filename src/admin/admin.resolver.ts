import { Args, Mutation, Resolver } from '@nestjs/graphql';
import { AdminEntity } from '@/admin/admin.entity';
import { AdminService } from '@/admin/admin.service';
import { CreateSubAdminInput } from '@/admin/admin.schema';

@Resolver(() => AdminEntity)
export class AdminResolver {
    constructor(private readonly service: AdminService) {}

    @Mutation(() => AdminEntity)
    async createSubAdmin(@Args('input') input: CreateSubAdminInput): Promise<AdminEntity> {
        return await this.service.createSubAdmin(input);
    }
}
