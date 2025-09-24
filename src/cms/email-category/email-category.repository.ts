import { Injectable, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { EmailCategoryEntity } from '@/cms/email-category/email-category.entity';
import { EmailCategoryRequest } from '@/cms/email-category/email-category.schema';
import { AdminEntity } from '@/admin/admin.entity';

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
}
