import { Injectable, Logger } from '@nestjs/common';
import { CreateContactRequest } from '@/contact/contact.schema';
import { ContactRepository } from '@/contact/contact.repository';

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
}