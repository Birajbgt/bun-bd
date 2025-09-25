import { Args, Context, Mutation, Resolver } from '@nestjs/graphql';
import { BulkEmailService } from '@/cms/bulk-email/bulk-email.service';
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { BulkEmailByRoleInput, BulkEmailInput, BulkEmailResponse } from '@/cms/bulk-email/bulk-email.schema';

@Resolver()
export class BulkEmailResolver {
    constructor(private readonly service: BulkEmailService) {}

    @Mutation(() => BulkEmailResponse)
    @UseGuards(JwtAuthGuard)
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
    async sendEmailByRole(
        @Args('input') input: BulkEmailByRoleInput,
        @Context() context: { req: any }
    ): Promise<BulkEmailResponse> {
        const { req } = context;
        const email = req.user.email;
        return this.service.sendEmailByRole(input, email);
    }
}
