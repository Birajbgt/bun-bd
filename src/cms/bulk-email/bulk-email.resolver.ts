import { Args, Context, Mutation, Resolver } from '@nestjs/graphql';
import { BulkEmailService } from '@/cms/bulk-email/bulk-email.service';
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { BulkEmailByRoleInput, BulkEmailInput, BulkEmailResponse } from '@/cms/bulk-email/bulk-email.schema';
import { RequiredPermissions } from '@/permissions/permissions.decorator';
import { Permissions } from '@/permissions/permissions.constants';

@Resolver()
export class BulkEmailResolver {
    constructor(private readonly service: BulkEmailService) {}

    @Mutation(() => BulkEmailResponse)
    @UseGuards(JwtAuthGuard)
    @RequiredPermissions(Permissions.EMAIL_CREATE)
    async createBulkEmail(
        @Args('input') input: BulkEmailInput,
        @Context() context: { req: any }
    ): Promise<BulkEmailResponse> {
        const { req } = context;
        const email = req.user.email;
        return this.service.createBulkEmail(input, email);
    }

    @Mutation(() => BulkEmailResponse)
    @UseGuards(JwtAuthGuard)
    @RequiredPermissions(Permissions.EMAIL_CREATE)
    async sendEmailByRole(
        @Args('input') input: BulkEmailByRoleInput,
        @Context() context: { req: any }
    ): Promise<BulkEmailResponse> {
        const { req } = context;
        const email = req.user.email;
        return this.service.sendEmailByRole(input, email);
    }
}
