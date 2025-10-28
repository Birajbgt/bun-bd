import { Injectable, Logger } from '@nestjs/common';
import { CreateContactRequest } from '@/contact/contact.schema';
import { ContactRepository } from '@/contact/contact.repository';
import { Contact } from '@/contact/contact.entity';

@Injectable()
export class ContactService {
    private logger = new Logger(ContactService.name);
    constructor(private readonly repo: ContactRepository) {}

    async createContact(input: CreateContactRequest) {
        try {
            return await this.repo.createContact(input);
        } catch (error) {
            this.logger.error(error);
            throw error;
        }
    }
    async getById(id: string): Promise<Contact | null> {
        try {
            return await this.repo.getById(id);
        } catch (error) {
            this.logger.error(error);
            throw error;
        }
    }

    async getAll(limit: number, offset: number): Promise<{ contact: Contact[]; total: number }> {
        try {
            return await this.repo.getAll(limit, offset);
        } catch (error) {
            this.logger.error(error);
            throw error;
        }
    }
}
