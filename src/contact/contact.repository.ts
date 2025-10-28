import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { CreateContactRequest } from '@/contact/contact.schema';
import { Contact } from '@/contact/contact.entity';

@Injectable()
export class ContactRepository {
    constructor(private readonly dataSource: DataSource) {}

    async createContact(input: CreateContactRequest): Promise<Contact> {
        const repo = this.dataSource.getRepository(Contact);

        const contact = repo.create({
            name: input.name,
            email: input.email,
            phone: input.phone,
            message: input.message,
        });

        return await repo.save(contact);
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
