import { Injectable } from '@nestjs/common';
import { EmailTemplateEntity } from '@/cms/email-template/email-template.entity';
import { EmailTemplateRepository } from '@/cms/email-template/email-template.repository';
import { CreateEmailTemplateRequest, UpdateEmailTemplateRequest } from '@/cms/email-template/email-template.schema';
import { CommonResponse } from '@/common/schemas/common.schema';

@Injectable()
export class EmailTemplateService {
    constructor(private readonly repo: EmailTemplateRepository) {}

    async createEmailTemplate(input: CreateEmailTemplateRequest): Promise<EmailTemplateEntity> {
        return await this.repo.createEmailTemplate(input);
    }

    async getAllTemplates(): Promise<EmailTemplateEntity[]> {
        return await this.repo.getAllTemplates();
    }

    async getTemplateById(id: string): Promise<EmailTemplateEntity | null> {
        return await this.repo.getTemplateById(id);
    }

    async getTemplatesByCategoryId(categoryId: string): Promise<EmailTemplateEntity[]> {
        return await this.repo.findByCategoryId(categoryId);
    }
    async deleteTemplateById(id: string): Promise<CommonResponse> {
        await this.repo.deleteTemplate(id);
        return { success: true, message: 'Template deleted successfully' };
    }
    async updateTemplateById(input: UpdateEmailTemplateRequest): Promise<EmailTemplateEntity> {
        return await this.repo.updateEmailTemplate(input);
    }
}
