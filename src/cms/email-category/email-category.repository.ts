import { Injectable, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { EmailCategoryEntity } from '@/cms/email-category/email-category.entity';
import { EmailCategoryRequest, EmailCategoryWithTemplatesResponse } from '@/cms/email-category/email-category.schema';
import { AdminEntity } from '@/admin/admin.entity';
import { EmailTemplateEntity } from '@/cms/email-template/email-template.entity';

@Injectable()
export class EmailCategoryRepository {
    constructor(private readonly dataSource: DataSource) {}

    async EmailCategory(input: EmailCategoryRequest, userId: string): Promise<EmailCategoryEntity> {
        const adminRepo = this.dataSource.getRepository(AdminEntity);
        const emailRepo = this.dataSource.getRepository(EmailCategoryEntity);
        const admin = await adminRepo.findOne({ where: { id: userId } });
        if (!admin) {
            throw new NotFoundException('User does not exist');
        }
        const createdByType = emailRepo.create({
            name: input.name,
            description: input.description,
            createdByType: admin?.role,
            createdById: admin?.id,
        });
        return await emailRepo.save(createdByType);
    }

    async findAll(): Promise<EmailCategoryWithTemplatesResponse[]> {
        const emailRepo = this.dataSource.getRepository(EmailCategoryEntity);
        const templateRepo = this.dataSource.getRepository(EmailTemplateEntity);
        const categories = await emailRepo.find();

        const result: EmailCategoryWithTemplatesResponse[] = [];

        for (const category of categories) {
            const [templates, count] = await templateRepo.findAndCount({ where: { categoryId: category.id } });

            const categoryWithTemplates = new EmailCategoryWithTemplatesResponse();
            Object.assign(categoryWithTemplates, category);
            categoryWithTemplates.templates = templates;
            categoryWithTemplates.templatesCount = count;
            result.push(categoryWithTemplates);
        }

        return result;
    }

    async findById(id: string): Promise<EmailCategoryWithTemplatesResponse> {
        const emailRepo = this.dataSource.getRepository(EmailCategoryEntity);
        const templateRepo = this.dataSource.getRepository(EmailTemplateEntity);

        const category = await emailRepo.findOne({ where: { id } });
        if (!category) throw new NotFoundException('Email Category not found');

        const [templates, count] = await templateRepo.findAndCount({ where: { categoryId: category.id } });

        const categoryWithTemplates = new EmailCategoryWithTemplatesResponse();
        Object.assign(categoryWithTemplates, category);
        categoryWithTemplates.templates = templates;
        categoryWithTemplates.templatesCount = count;

        return categoryWithTemplates;
    }
    async deleteCategory(id: string): Promise<void> {
        const emailRepo = this.dataSource.getRepository(EmailCategoryEntity);
        const templateRepo = this.dataSource.getRepository(EmailTemplateEntity);

        const category = await emailRepo.findOne({ where: { id } });
        if (!category) {
            throw new NotFoundException('Email Category not found');
        }
        await templateRepo.delete({ categoryId: category.id });
        await emailRepo.delete({ id: category.id });
    }
}
