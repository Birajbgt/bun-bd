import { Injectable } from '@nestjs/common';
import { EmailCategoryRepository } from '@/cms/email-category/email-category.repository';
import { EmailCategoryEntity } from '@/cms/email-category/email-category.entity';
import {
    EmailCategoriesResponse,
    EmailCategoryRequest,
    EmailCategoryResponseById,
} from '@/cms/email-category/email-category.schema';
import { CommonResponse } from '@/common/schemas/common.schema';

@Injectable()
export class EmailCategoryService {
    constructor(private readonly repo: EmailCategoryRepository) {}
    async createEmailCategory(input: EmailCategoryRequest, user: any): Promise<EmailCategoryEntity> {
        const adminId: string = user.id;

        return await this.repo.EmailCategory(input, adminId);
    }
    async getAllEmailCategories(): Promise<EmailCategoriesResponse> {
        const res = await this.repo.findAll();
        return {
            success: true,
            message: 'fetched all category',
            categories: res,
        };
    }

    async getEmailCategoryById(id: string): Promise<EmailCategoryResponseById> {
        const res = await this.repo.findById(id);
        return {
            success: true,
            message: 'fetched all category',
            category: res,
        };
    }

    async deleteCategoryById(id: string): Promise<CommonResponse> {
        await this.repo.deleteCategory(id);
        return { success: true, message: 'Category and its templates deleted successfully' };
    }


}
