import { Injectable, Logger } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { TicketService } from '@/ticket/ticket.service';
import { InvoiceService } from '@/invoice/invoice.service';
import { PnrEntity } from '@/pnr/pnr.entity';
import { PNRBookingsUtil, PNRUpdateUtil, PnrUtil } from '@/common/utils/pnr.util';
import { PnrStatus } from '@/common/enum/pnr.enum';
export interface TicketingResult {
    success: true;
    message: string;
    status?: string;
    detail?: string;
}

@Injectable()
export class PaymentProcessingService {
    private readonly logger = new Logger(PaymentProcessingService.name);

    constructor(
        @InjectDataSource() private readonly dataSource: DataSource,
        private readonly ticketService: TicketService,
        private readonly invoiceService: InvoiceService
    ) {}

    async processSuccessfulPayment(
        transactionId: string,
        contextId: string,
        extraResponse?: { status?: string; detail?: string }
    ): Promise<TicketingResult> {
        const pnrRepo = this.dataSource.getRepository(PnrEntity);
        await PNRBookingsUtil(contextId, pnrRepo, PnrStatus.PENDING);
        await PNRUpdateUtil(contextId, pnrRepo, { isPaid: true });
        try {
            await this.ticketService.ticket({ PNR_Id: contextId });
            try {
                await this.invoiceService.invoiceAndTicket({ PNR_Id: contextId }, transactionId);

                return {
                    success: true,
                    message: 'Payment validated and ticket issued successfully.',
                    ...extraResponse,
                };
            } catch (invoiceError) {
                this.logger.error(`Invoice/PDF generation failed for PNR ${contextId}:`, invoiceError);

                return {
                    success: true,
                    message: 'Ticket issued successfully, but PDF generation failed. Please contact admin.',
                    ...extraResponse,
                };
            }
        } catch (ticketError) {
            this.logger.error(`Ticketing failed for PNR ${contextId}:`, ticketError);

            return {
                success: true,
                message: 'Payment successful, but automated ticketing failed. Please contact support.',
                ...extraResponse,
            };
        }
    }
}
