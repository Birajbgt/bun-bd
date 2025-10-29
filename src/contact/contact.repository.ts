import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { CreateContactRequest } from '@/contact/contact.schema';
import { Contact } from '@/contact/contact.entity';
import { EmailUtil } from '@/common/utils/email.util';
import { AdminEntity } from '@/admin/admin.entity';
import { AdminRole } from '@/common/enum/admin.enum';

@Injectable()
export class ContactRepository {
    constructor(
        private readonly dataSource: DataSource,
        private readonly emailUtil: EmailUtil
    ) {}

    async createContact(input: CreateContactRequest): Promise<Contact> {
        const repo = this.dataSource.getRepository(Contact);
        const adminRepo = this.dataSource.getRepository(AdminEntity);

        const contact = repo.create({
            name: input.name,
            email: input.email,
            phone: input.phone,
            message: input.message,
        });

        await repo.save(contact);
        const superAdmin = await adminRepo.findOne({ where: { role: AdminRole.SUPERADMIN } });
        if (!superAdmin) {
            throw new Error('Super admin not found');
        }
        await this.emailUtil.sendEmail(superAdmin.email, 'contact', { contact }, 'Contact details');
        return contact;
    }

    async getById(id: string): Promise<Contact | null> {
        const repo = this.dataSource.getRepository(Contact);

        return await repo.findOneBy({ id });
    }

    async getAll(limit: number, offset: number): Promise<{ contact: Contact[]; total: number }> {
        const repo = this.dataSource.getRepository(Contact);
        const [contact, total] = await repo.findAndCount({
            skip: offset,
            take: limit,
            order: { createdAt: 'DESC' },
        });
        return { contact, total };
    }
}
