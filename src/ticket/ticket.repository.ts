import { Injectable, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { TicketEntity } from '@/ticket/ticket.entity';
import { SummaryDto } from '@/ticket/dtos/sabre-ticket-response.dto';
import { PnrEntity } from '@/pnr/pnr.entity';
import { PNRBookingsUtil, PnrUtil } from '@/common/utils/pnr.util';
import { PnrStatus } from '@/common/enum/pnr.enum';

@Injectable()
export class TicketRepository {
    private readonly logger = new Logger(TicketRepository.name);

    constructor(private readonly dataSource: DataSource) {}

    async createTicketsFromResponse(response: any): Promise<TicketEntity[]> {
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

            const ticketRepo = this.dataSource.getRepository(TicketEntity);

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

    async getTicketDetails(input: any): Promise<TicketEntity[] | null> {
        try {
            const pnrNumber = input?.PNR_Id || '';
            if (!pnrNumber) return null;

            const pnrRepo = this.dataSource.getRepository(PnrEntity);
            const ticketRepo = this.dataSource.getRepository(TicketEntity);

            const pnr = await pnrRepo.findOne({
                where: { pnrNumber: pnrNumber },
                select: ['id'],
            });

            if (!pnr) {
                this.logger.warn(`No PNR found for number: ${pnrNumber}`);
                return null;
            }
            const tickets = await ticketRepo.find({
                where: { pnrId: pnr.id },
            });
            return tickets.length ? tickets : null;
        } catch (error) {
            this.logger.error('Error getting ticket details from response:', error);
            throw error;
        }
    }
}
