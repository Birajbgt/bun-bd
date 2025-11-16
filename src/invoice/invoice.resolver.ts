import { Args, Query, Resolver } from '@nestjs/graphql';
import { InvoiceService } from '@/invoice/invoice.service';
import { Ticket } from '@/ticket/ticket.schema';
import { ObjectType, Field } from '@nestjs/graphql';
import { PdfService } from '@/pdf/pdf.service';
import { PnrService } from '@/pnr/pnr.service';

@ObjectType()
class TestttResponse {
    @Field() success: boolean;
    @Field() message: string;
    @Field({ nullable: true }) faqs?: string;
    @Field({ nullable: true }) savedPath?: string;
}

@Resolver()
export class InvoiceResolver {
    constructor(
        private service: InvoiceService,
        private pdfService: PdfService,
        private pnrService: PnrService
    ) {}
    @Query(() => TestttResponse)
    async testtt(@Args('input') input: Ticket) {
        try {
            const faqs = await this.service.getticketdetails(input);
            const saved = await this.service.createInvoice(input);
            console.log(saved);
            console.log(saved?.outPath);
            const pdf = await this.pdfService.convertHtmlToPdfTicket(saved?.outPath);
            // save in the data base
            const savepnr = await this.pnrService.updateTicketUrl(input.PNR_Id, pdf.pdfUrl);

            console.log(pdf);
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
