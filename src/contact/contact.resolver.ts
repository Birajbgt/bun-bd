import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { Logger } from '@nestjs/common';
import {
    CreateContactRequest,
    CreateContactResponse,
    GetAllContactResponse,
    GetContactByIdResponse,
} from '@/contact/contact.schema';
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
    @Query(() => GetContactByIdResponse)
    async getContactById(@Args('id') id: string): Promise<GetContactByIdResponse> {
        const contact = await this.service.getById(id);
        return {
            success: true,
            message: contact ? 'Contact fetched successfully' : 'Contact not found',
            contact: contact ?? undefined,
        };
    }

    @Query(() => GetAllContactResponse)
    async getAllContact(
        @Args('limit', { type: () => Number, nullable: true }) limit = 10,
        @Args('offset', { type: () => Number, nullable: true }) offset = 0
    ): Promise<GetAllContactResponse> {
        const { contact, total } = await this.service.getAll(limit, offset);
        return {
            success: true,
            message: 'contact fetched successfully',
            contact,
            total,
        };
    }
}
