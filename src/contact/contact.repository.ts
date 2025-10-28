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
}