import { Injectable } from '@nestjs/common';
import { EmailCategoryRepository } from '@/cms/email-category/email-category.repository';
import { EmailCategoryEntity } from '@/cms/email-category/email-category.entity';
import { EmailCategoryRequest } from '@/cms/email-category/email-category.schema';

@Injectable()
export class EmailCategoryService {
    constructor(private readonly repo: EmailCategoryRepository) {}
    async createEmailCategory(input: EmailCategoryRequest, user: any): Promise<EmailCategoryEntity> {
        const adminId: string = user.id;

        return await this.repo.EmailCategory(input, adminId);
    }
    async getAllEmailCategories(): Promise<EmailCategoryEntity[]> {
        return this.repo.findAll();
    }

    async getEmailCategoryById(id: string): Promise<EmailCategoryEntity> {
        return this.repo.findById(id);
    }
}
