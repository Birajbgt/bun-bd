import { Injectable, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { Ticket } from '@/ticket/ticket.entity';
import { SummaryDto } from '@/ticket/dtos/sabre-ticket-response.dto';
import { PnrEntity } from '@/pnr/pnr.entity';
import { PNRBookingsUtil, PnrUtil } from '@/common/utils/pnr.util';
import { PnrStatus } from '@/common/enum/pnr.enum';

@Injectable()
export class TicketRepository {
    private readonly logger = new Logger(TicketRepository.name);

    constructor(private readonly dataSource: DataSource) {}

    async createTicketsFromResponse(response: any): Promise<Ticket[]> {
        this.logger.debug('Creating tickets from response:', response);
        try {
            const summaries = response?.Response?.AirTicketRS?.Summary || [];
            const pnrNumber = response?.Request?.AirTicketRQ?.Itinerary?.ID || '';

            if (!summaries.length) {
                throw new Error('No ticket summaries found in response');
            }
            const pnrRepo = this.dataSource.getRepository(PnrEntity);
            const pnrId = await PnrUtil(pnrNumber, pnrRepo);

            if (!pnrId) {
                throw new Error(`PNR with number ${pnrNumber} not found`);
            }

            const ticketRepo = this.dataSource.getRepository(Ticket);

            const ticketEntities = summaries.map((summary: SummaryDto) =>
                ticketRepo.create({
                    pnrId,
                    ticketNumber: summary.DocumentNumber,
                    localIssueDateTime: summary.LocalIssueDateTime,
                    firstName: summary.FirstName,
                    lastName: summary.LastName,
                    currencyCode: summary.TotalAmount.currencyCode,
                    totalAmount: parseInt(summary.TotalAmount.content),
                })
            );
            const ticket = await ticketRepo.save(ticketEntities);
            await PNRBookingsUtil(pnrNumber, pnrRepo, PnrStatus.BOOKED);
            return ticket;
        } catch (error) {
            this.logger.error('Error creating tickets from response:', error);
            throw error;
        }
    }
}
