import { Injectable, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { TicketEntity } from '@/ticket/ticket.entity';
import { SummaryDto } from '@/ticket/dtos/sabre-ticket-response.dto';
import { PnrEntity } from '@/pnr/pnr.entity';
import { cleanArray, PNRBookingsUtil, PnrUtil } from '@/common/utils/pnr.util';
import { PnrStatus } from '@/common/enum/pnr.enum';
import { PnrFlightDetailEntity } from '@/pnr-flight-details/pnr-flight-details.entity';
import { PnrPassengerEntity } from '@/pnr-passenger/pnr-passenger.entity';
import { PnrBaggageDetailEntity } from '@/pnr-baggage/pnr-baggage.entity';
import { PnrContactDetailEntity } from '@/pnr-contact-person/pnr-contact-person.entity';
import { parseSectorBaggage } from '@/common/utils/baggage.util';

type CleanedTicket = Omit<TicketEntity, 'id' | 'createdAt' | 'updatedAt' | 'pnrId'>;
type CleanedFlightDetail = Omit<PnrFlightDetailEntity, 'id' | 'createdAt' | 'updatedAt' | 'pnrId'>;
type CleanedPassenger = Omit<PnrPassengerEntity, 'id' | 'createdAt' | 'updatedAt' | 'pnrId'>;
type CleanedContactDetail = Omit<PnrContactDetailEntity, 'id' | 'createdAt' | 'updatedAt' | 'pnrId'>;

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
    async getTicketDetails(input: any): Promise<{
        tickets: CleanedTicket[] | null;
        flightDetails: CleanedFlightDetail[] | null;
        passengers: CleanedPassenger[] | null;
        baggage: Record<string, any> | null;
        contactDetails: CleanedContactDetail[] | null;
    } | null> {
        try {
            const pnrNumber = input?.PNR_Id || '';
            if (!pnrNumber) return null;

            const pnrRepo = this.dataSource.getRepository(PnrEntity);
            const ticketRepo = this.dataSource.getRepository(TicketEntity);
            const flightDetailRepo = this.dataSource.getRepository(PnrFlightDetailEntity);
            const passengerRepo = this.dataSource.getRepository(PnrPassengerEntity);
            const baggageRepo = this.dataSource.getRepository(PnrBaggageDetailEntity);
            const contactRepo = this.dataSource.getRepository(PnrContactDetailEntity);

            const pnr = await pnrRepo.findOne({
                where: { pnrNumber: pnrNumber },
                select: ['id'],
            });

            if (!pnr) {
                this.logger.warn(`No PNR found for number: ${pnrNumber}`);
                return null;
            }

            const [tickets, flightDetails, passengers, baggageDetails, contactDetails] = await Promise.all([
                ticketRepo.find({ where: { pnrId: pnr.id } }),
                flightDetailRepo.find({ where: { pnrId: pnr.id } }),
                passengerRepo.find({ where: { pnrId: pnr.id } }),
                baggageRepo.find({ where: { pnrId: pnr.id } }),
                contactRepo.find({ where: { pnrId: pnr.id } }),
            ]);

            let baggage: Record<string, any> | null = null;
            if (baggageDetails.length) {
                const allDetailLines = baggageDetails
                    .map(b => b.detail?.baggageData)
                    .filter(Boolean)
                    .flatMap((details: string[]) => details);
                baggage = parseSectorBaggage(allDetailLines);
            }

            return {
                tickets: tickets.length ? cleanArray(tickets) : null,
                flightDetails: flightDetails.length ? cleanArray(flightDetails) : null,
                passengers: passengers.length ? cleanArray(passengers) : null,
                baggage,
                contactDetails: contactDetails.length ? cleanArray(contactDetails) : null,
            };
        } catch (error) {
            this.logger.error('Error getting ticket details from response:', error);
            throw error;
        }
    }
}
