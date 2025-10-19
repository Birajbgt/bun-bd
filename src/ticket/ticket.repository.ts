import { Injectable, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { TicketEntity } from '@/ticket/ticket.entity';
import { SummaryDto } from '@/ticket/dtos/sabre-ticket-response.dto';
import { PnrEntity } from '@/pnr/pnr.entity';
import { cleanArray, PNRBookingsUtil, PNRUpdateUtil, PnrUtil } from '@/common/utils/pnr.util';
import { PnrStatus } from '@/common/enum/pnr.enum';
import { PnrFlightDetailEntity } from '@/pnr-flight-details/pnr-flight-details.entity';
import { PnrPassengerEntity } from '@/pnr-passenger/pnr-passenger.entity';
import { PnrBaggageDetailEntity } from '@/pnr-baggage/pnr-baggage.entity';
import { PnrContactDetailEntity } from '@/pnr-contact-person/pnr-contact-person.entity';
import { parseSectorBaggage } from '@/common/utils/baggage.util';
import { UserRole } from '@/common/enum/user.enum';
import { AgentEntity } from '@/agent/agent.entity';
import { AgencyEntity } from '@/agency/agency.entity';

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
                    middleName: summary?.MiddleName || '',
                    lastName: summary.LastName,
                    currencyCode: summary.TotalAmount.currencyCode,
                    totalAmount: parseInt(summary.TotalAmount.content),
                })
            );
            const ticket = await ticketRepo.save(ticketEntities);
            await PNRUpdateUtil(pnrNumber, pnrRepo, { status: PnrStatus.BOOKED, isPaid: true });
            return ticket;
        } catch (error) {
            this.logger.error('Error creating tickets from response:', error);
            throw error;
        }
    }
    // async getTicketDetails(input: any): Promise<TicketDetailsResponseDto | null> {
    //     try {
    //         const pnrNumber = input?.PNR_Id || '';
    //         if (!pnrNumber) return null;
    //
    //         const pnrRepo = this.dataSource.getRepository(PnrEntity);
    //         const ticketRepo = this.dataSource.getRepository(TicketEntity);
    //         const flightDetailRepo = this.dataSource.getRepository(PnrFlightDetailEntity);
    //         const baggageRepo = this.dataSource.getRepository(PnrBaggageDetailEntity);
    //         const contactRepo = this.dataSource.getRepository(PnrContactDetailEntity);
    //         const agentRepo = this.dataSource.getRepository(AgentEntity);
    //         const agencyRepo = this.dataSource.getRepository(AgencyEntity);
    //
    //         const pnr = await pnrRepo.findOne({
    //             where: { pnrNumber },
    //             select: ['id', 'bookedById', 'bookedByType'],
    //         });
    //
    //         if (!pnr) return null;
    //
    //         const [tickets, flightDetails, baggageDetails, contactDetails] = await Promise.all([
    //             ticketRepo.find({ where: { pnrId: pnr.id } }),
    //             flightDetailRepo.find({ where: { pnrId: pnr.id } }),
    //             baggageRepo.find({ where: { pnrId: pnr.id } }),
    //             contactRepo.find({ where: { pnrId: pnr.id } }),
    //         ]);
    //
    //         // --- Clean tickets ---
    //         const cleanedTickets: CleanedTicket[] | null = tickets.length
    //             ? tickets.map((t) => ({
    //                   ticketNumber: t.ticketNumber,
    //                   localIssueDateTime: t.localIssueDateTime,
    //                   firstName: t.firstName,
    //                   middleName: t.middleName ?? undefined,
    //                   lastName: t.lastName,
    //                   currencyCode: t.currencyCode,
    //                   totalAmount: t.totalAmount,
    //               }))
    //             : null;
    //
    //         // --- Clean flight details ---
    //         const cleanedFlightDetails: CleanedFlightDetail[] | null = flightDetails.length
    //             ? flightDetails.map((f) => ({
    //                   segmentNumber: f.id,
    //                   departureAirport: f.departureAirport,
    //                   arrivalAirport: f.arrivalAirport,
    //                   departureDateTime: f.departureTime,
    //                   arrivalDateTime: f.arrivalTime,
    //                   marketingAirline: f.airline,
    //                   flightNumber: f.flightNumber,
    //                   bookingCode: f.bookingClass ?? undefined,
    //                   cabinCode: f.cabinClass ?? undefined,
    //                   mealCode: f.mealCode ?? undefined,
    //               }))
    //             : null;
    //
    //         // --- Clean contact details ---
    //         const cleanedContactDetails: CleanedContactDetail[] | null = contactDetails.length
    //             ? contactDetails.map((c) => ({
    //                   name: [c.firstName, c.middleName, c.lastName].filter(Boolean).join(' '),
    //                   email: c.email,
    //                   phone: c.phone,
    //               }))
    //             : null;
    //
    //         // --- Baggage ---
    //         let baggage: Record<string, any> | null = null;
    //         if (baggageDetails.length) {
    //             const allDetailLines = baggageDetails
    //                 .map((b) => b.detail?.baggageData)
    //                 .filter(Boolean)
    //                 .flatMap((details: string[]) => details);
    //             baggage = parseSectorBaggage(allDetailLines);
    //         }
    //
    //         // --- Agency Details ---
    //         let agencyDetails: AgencyDetails | null = null;
    //
    //         if (pnr.bookedByType === UserRole.USER) {
    //             agencyDetails = {
    //                 agencyName: 'Gotravel Partner',
    //                 agencyLogoUrl: 'jjdfsakjhkafdskj',
    //                 email: 'support@gotravel.com',
    //                 phone: '+977-1-5970047',
    //                 address: 'New Baneshwor, Kathmandu, Nepal',
    //             };
    //         } else if (pnr.bookedByType === UserRole.AGENT) {
    //             const agent = await agentRepo.findOne({
    //                 where: { id: pnr.bookedById },
    //                 select: ['agencyId'],
    //             });
    //
    //             if (agent?.agencyId) {
    //                 const agency = await agencyRepo.findOne({
    //                     where: { id: agent.agencyId },
    //                     select: ['name', 'email', 'phone', 'address', 'logoUrl'],
    //                 });
    //
    //                 if (agency) {
    //                     agencyDetails = {
    //                         agencyName: agency.name,
    //                         agencyLogoUrl: agency.logoUrl ?? undefined,
    //                         email: agency.email,
    //                         phone: agency.phone,
    //                         address: agency.address,
    //                     };
    //                 }
    //             }
    //         }
    //
    //         return {
    //             tickets: cleanedTickets,
    //             flightDetails: cleanedFlightDetails,
    //             baggage,
    //             contactDetails: cleanedContactDetails,
    //             agencyDetails,
    //         };
    //     } catch (error) {
    //         this.logger.error('Error getting ticket details from response:', error);
    //         throw error;
    //     }
    // }

    async getTicketDetails(input: any): Promise<{
        tickets: CleanedTicket[] | null;
        flightDetails: CleanedFlightDetail[] | null;
        baggage: Record<string, any> | null;
        contactDetails: CleanedContactDetail[] | null;
        agencyDetails: Record<string, any> | null;
    } | null> {
        try {
            const pnrNumber = input?.PNR_Id || '';
            if (!pnrNumber) return null;

            const pnrRepo = this.dataSource.getRepository(PnrEntity);
            const ticketRepo = this.dataSource.getRepository(TicketEntity);
            const flightDetailRepo = this.dataSource.getRepository(PnrFlightDetailEntity);
            const baggageRepo = this.dataSource.getRepository(PnrBaggageDetailEntity);
            const contactRepo = this.dataSource.getRepository(PnrContactDetailEntity);
            const agentRepo = this.dataSource.getRepository(AgentEntity);
            const agencyRepo = this.dataSource.getRepository(AgencyEntity);

            const pnr = await pnrRepo.findOne({
                where: { pnrNumber: pnrNumber },
                select: ['id', 'bookedById', 'bookedByType'],
            });

            if (!pnr) {
                this.logger.warn(`No PNR found for number: ${pnrNumber}`);
                return null;
            }

            const [tickets, flightDetails, baggageDetails, contactDetails] = await Promise.all([
                ticketRepo.find({ where: { pnrId: pnr.id } }),
                flightDetailRepo.find({ where: { pnrId: pnr.id } }),
                baggageRepo.find({ where: { pnrId: pnr.id } }),
                contactRepo.find({ where: { pnrId: pnr.id } }),
            ]);

            let baggage: Record<string, any> | null = null;
            if (baggageDetails.length) {
                const allDetailLines = baggageDetails
                    .map((b) => b.detail?.baggageData)
                    .filter(Boolean)
                    .flatMap((details: string[]) => details);
                baggage = parseSectorBaggage(allDetailLines);
            }
            let agencyDetails: Record<string, any> | null = null;

            if (pnr.bookedByType === UserRole.USER) {
                agencyDetails = {
                    agencyName: 'Gotravel Patner ',
                    agencyLogoUrl: 'jjdfsakjhkafdskj',
                    email: 'support@gotravel.com',
                    phone: '+977-1-5970047',
                    address: 'New Baneshwor, Kathmandu, Nepal',
                };
            } else if (pnr.bookedByType === UserRole.AGENT) {
                const agent = await agentRepo.findOne({
                    where: { id: pnr.bookedById },
                    select: ['agencyId'],
                });

                if (agent?.agencyId) {
                    const agency = await agencyRepo.findOne({
                        where: { id: agent.agencyId },
                        select: ['name', 'email', 'phone', 'address', 'logoUrl'],
                    });

                    if (agency) {
                        agencyDetails = {
                            agencyName: agency.name,
                            agencyLogoUrl: agency.logoUrl,
                            email: agency.email,
                            phone: agency.phone,
                            address: agency.address,
                        };
                    }
                }
            }
            return {
                tickets: tickets.length ? cleanArray(tickets) : null,
                flightDetails: flightDetails.length ? cleanArray(flightDetails) : null,
                baggage,
                contactDetails: contactDetails.length ? cleanArray(contactDetails) : null,
                agencyDetails,
            };
        } catch (error) {
            this.logger.error('Error getting ticket details from response:', error);
            throw error;
        }
    }
}
