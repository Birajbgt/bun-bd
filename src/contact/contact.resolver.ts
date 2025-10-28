import { Args, Mutation, Resolver } from '@nestjs/graphql';
import { Logger } from '@nestjs/common';
import { CreateContactRequest, CreateContactResponse } from '@/contact/contact.schema';
import { ContactService } from '@/contact/contact.service';

@Resolver()
export class ContactResolver {
    private readonly logger = new Logger(ContactResolver.name);
    constructor(private readonly service: ContactService) {}


    @Mutation(() => CreateContactResponse)
    async createContact(@Args('input') input: CreateContactRequest): Promise<CreateContactResponse> {
        const contact = await this.service.createContact(input);
        return {
            success: true,
            message: 'Contact  created successfully',
            id: contact.id,
        };
    }
}
