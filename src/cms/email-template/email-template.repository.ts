import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { CreateEmailTemplateRequest, UpdateEmailTemplateRequest } from '@/cms/email-template/email-template.schema';
import { EmailTemplateEntity } from '@/cms/email-template/email-template.entity';

@Injectable()
export class EmailTemplateRepository {
    constructor(private dataSource: DataSource) {}

    private get repo() {
        return this.dataSource.getRepository(EmailTemplateEntity);
    }

    async createEmailTemplate(input: CreateEmailTemplateRequest): Promise<EmailTemplateEntity> {
        const created = this.repo.create({
            subject: input.subject,
            body: input.body,
            categoryId: input.categoryId,
        });
        return await this.repo.save(created);
    }

    async getAllTemplates(): Promise<EmailTemplateEntity[]> {
        return await this.repo.find();
    }

    async getTemplateById(id: string): Promise<EmailTemplateEntity | null> {
        return await this.repo.findOne({ where: { id } });
    }
    async findByCategoryId(categoryId: string): Promise<EmailTemplateEntity[]> {
        const emailRepo = this.dataSource.getRepository(EmailTemplateEntity);
        return await emailRepo.find({
            where: { categoryId },
            order: { createdAt: 'DESC' },
        });
    }
    async deleteTemplate(id: string): Promise<void> {
        const templateRepo = this.dataSource.getRepository(EmailTemplateEntity);

        const template = await templateRepo.findOne({ where: { id } });
        if (!template) {
            throw new Error('Email Template not found');
        }

        await templateRepo.delete({ id });
    }
    async updateEmailTemplate(input: UpdateEmailTemplateRequest): Promise<EmailTemplateEntity> {
        const { id, subject, body } = input;

        const existing = await this.repo.findOne({ where: { id } });
        if (!existing) {
            throw new Error('Email Template not found');
        }
        existing.subject = subject;
        existing.body = body;
        return await this.repo.save(existing);
    }
}
