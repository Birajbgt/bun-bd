import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';
import { Ticket } from '@/ticket/ticket.schema';
import { SabreTicketAdapterService } from '@/adapters/sabre/ticket.adapter';

@Injectable()
export class TicketService {
    private readonly logger = new Logger(TicketService.name);
    constructor(private readonly sabreAirTicketAdapter: SabreTicketAdapterService) {}

    async Ticket(input: Ticket): Promise<any> {
        try {
            return await this.sabreAirTicketAdapter.sabreAirTicket(input);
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
