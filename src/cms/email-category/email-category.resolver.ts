import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import { EmailCategoryService } from '@/cms/email-category/email-category.service';
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import {
    EmailCategoriesResponse,
    EmailCategoryRequest,
    EmailCategoryResponse,
    EmailCategoryResponseById,
} from '@/cms/email-category/email-category.schema';
import { EmailCategoryEntity } from '@/cms/email-category/email-category.entity';
import { CommonResponse } from '@/common/schemas/common.schema';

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
    @Query(() => EmailCategoriesResponse)
    @UseGuards(JwtAuthGuard)
    async getAllEmailCategories(): Promise<EmailCategoriesResponse> {
        return this.service.getAllEmailCategories();
    }

    @Query(() => EmailCategoryResponseById)
    @UseGuards(JwtAuthGuard)
    async getEmailCategoryById(@Args('id') id: string): Promise<EmailCategoryResponseById> {
        return this.service.getEmailCategoryById(id);
    }

    @Mutation(() => CommonResponse)
    @UseGuards(JwtAuthGuard)
    async deleteCategory(@Args('id') id: string): Promise<CommonResponse> {
        return await this.service.deleteCategoryById(id);
    }
}
