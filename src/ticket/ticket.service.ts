import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import axios from 'axios';
import { Ticket } from '@/ticket/ticket.schema';
import { SabreTicketAdapterService } from '@/adapters/sabre/ticket.adapter';
import { TicketRepository } from '@/ticket/ticket.repository';

@Injectable()
export class TicketService {
    private readonly logger = new Logger(TicketService.name);
    constructor(
        private readonly sabreAirTicketAdapter: SabreTicketAdapterService,
        private readonly ticketRepository: TicketRepository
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
}
