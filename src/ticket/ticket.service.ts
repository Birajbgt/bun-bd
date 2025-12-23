import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';
import { MailTicket, Ticket } from '@/ticket/ticket.schema';
import { SabreTicketAdapterService } from '@/adapters/sabre/ticket.adapter';
import { TicketRepository } from '@/ticket/ticket.repository';
import { EmailUtil } from '@/common/utils/email.util';
import { PnrRepository } from '@/pnr/pnr.repository';
import { InvoiceService } from '@/invoice/invoice.service';
import { PnrStatus } from '@/common/enum/pnr.enum';

@Injectable()
export class TicketService {
    private readonly logger = new Logger(TicketService.name);
    constructor(
        private readonly sabreAirTicketAdapter: SabreTicketAdapterService,
        private readonly ticketRepository: TicketRepository,
        private readonly pnrRepository: PnrRepository,
        private readonly emailUtil: EmailUtil,
        private invoiceService: InvoiceService
    ) {}

    async ticket(input: Ticket): Promise<any> {
        const response = await this.sabreAirTicketAdapter.sabreAirTicket(input);
        if (response.Response.AirTicketRS.ApplicationResults.status !== 'Complete') {
            throw new Error('not completed');
        }
        try {
            await this.ticketRepository.createTicketsFromResponse(response);
            return response;
        } catch (error) {
            if (axios.isAxiosError(error)) {
                this.logger.error('Axios error:', error.response?.data || error.message);
            } else {
                this.logger.error('Unexpected error:', error);
            }
            throw error;
        }
    }
    async ticketDetails(input: Ticket) {
        try {
            const response = await this.ticketRepository.getTicketDetails(input);
            return response;
        } catch (error) {
            if (axios.isAxiosError(error)) {
                this.logger.error('Axios error:', error.response?.data || error.message);
            } else {
                this.logger.error('Unexpected error:', error);
            }
            throw error;
        }
    }

    async getTicketUrl(input: Ticket) {
        const pnr = await this.pnrRepository.getPnrBySabreNumber(input.PNR_Id);

        if (!pnr) {
            throw new Error('No pnr found');
        }
        return {
            success: true,
            message: `ticket url for pnr ${pnr.pnrNumber}`,
            ticketUrl: pnr.ticketUrl,
            pnrNumber: pnr.pnrNumber,
            airPnrNumber: pnr.airlinePnrNumber,
            invoiceUrl: pnr.invoiceUrl,
            pnrId: pnr.id,
        };
    }

    async sendTicket(input: MailTicket) {
        const { email, PNR_Id } = input;

        const pnr = await this.pnrRepository.getPnrBySabreNumber(PNR_Id);

        if (!pnr) {
            return {
                success: false,
                message: 'PNR not found',
            };
        }

        let ticketUrl = pnr.ticketUrl;

        if (!ticketUrl) {
            if (pnr.status == PnrStatus.BOOKED) {
                const result = await this.invoiceService.ticketUpdate({ PNR_Id: PNR_Id });
                ticketUrl = result.pdfUrl;
            } else {
                return {
                    success: false,
                    message: 'Ticket URL not found',
                };
            }
        }
        const attachments = [ticketUrl];

        await this.emailUtil.sendEmailWithAttachments(
            email,
            'custom',
            { pnrNumber: PNR_Id },
            attachments,
            'Your Ticket'
        );
        return {
            success: true,
            message: `Ticket sent successfully to ${email}`,
        };
    }
}
