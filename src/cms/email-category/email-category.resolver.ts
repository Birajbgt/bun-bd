import { Args, Context, Mutation, Resolver } from '@nestjs/graphql';
import { EmailCategoryService } from '@/cms/email-category/email-category.service';
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { EmailCategoryRequest, EmailCategoryResponse } from '@/cms/email-category/email-category.schema';

@Resolver()
export class EmailCategoryResolver {
    constructor(private readonly service: EmailCategoryService) {}
    @Mutation(() => EmailCategoryResponse)
    @UseGuards(JwtAuthGuard)
    async createEmailCategory(
        @Args('input') input: EmailCategoryRequest,
        @Context() context: { req: any }
    ): Promise<EmailCategoryResponse> {
        const { req } = context;
        const user = req.user;
        const category = await this.service.createEmailCategory(input, user);

        return {
            success: true,
            message: 'Email Category created successfully',
            category: category,
        };
    }
}
