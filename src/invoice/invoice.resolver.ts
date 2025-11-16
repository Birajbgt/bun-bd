import { Args, Query, Resolver } from '@nestjs/graphql';
import { InvoiceService } from '@/invoice/invoice.service';
import { Ticket } from '@/ticket/ticket.schema';
import { ObjectType, Field } from '@nestjs/graphql';

@ObjectType()
class TestttResponse {
    @Field() success: boolean;
    @Field() message: string;
    @Field({ nullable: true }) faqs?: string;
    @Field({ nullable: true }) savedPath?: string;
}

@Resolver()
export class InvoiceResolver {
    constructor(private service: InvoiceService) {}
    @Query(() => TestttResponse)
    async testtt(@Args('input') input: Ticket) {
        try {
            const faqs = await this.service.getticketdetails(input);
            const saved = await this.service.createInvoice(input);
            console.log(saved);
            return {
                success: true,
                message: 'Ticket details fetched and HTML saved',
                faqs: faqs ? JSON.stringify(faqs) : null,
            } as TestttResponse;
        } catch (error) {
            throw error;
        }
    }
}