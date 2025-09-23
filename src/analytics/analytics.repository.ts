import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { AgentEntity } from '@/agent/agent.entity';
import { AgencyEntity } from '@/agency/agency.entity';
import { UserEntity } from '@/user/user.entity';
import { PnrEntity } from '@/pnr/pnr.entity';
import { PnrStatus } from '@/common/enum/pnr.enum';
import { PnrFlightDetailEntity } from '@/pnr-flight-details/pnr-flight-details.entity';
import { AdminSummaryResponse } from '@/analytics/analytics.schema';

@Injectable()
export class AnalyticsRepository {
    constructor(private readonly dataSource: DataSource) {}

    async adminAnalytics(userId: string): Promise<AdminSummaryResponse> {
        const agentRepo = this.dataSource.getRepository(AgentEntity);
        const agencyRepo = this.dataSource.getRepository(AgencyEntity);
        const userRepo = this.dataSource.getRepository(UserEntity);
        const pnrRepo = this.dataSource.getRepository(PnrEntity);
        const flightRepo = this.dataSource.getRepository(PnrFlightDetailEntity);

        const agentCount = await agentRepo.count();
        const agencyCount = await agencyRepo.count();
        const userCount = await userRepo.count();

        const totalIssuedTicketCount = await pnrRepo.count({
            where: { status: PnrStatus.BOOKED },
        });
        const totalBookedPnrCount = await pnrRepo.count();

        const highestPerformingAgenciesRaw = await agencyRepo
            .createQueryBuilder('agency')
            .leftJoin(AgentEntity, 'agent', 'agent.agencyId = agency.id')
            .leftJoin(
                PnrEntity,
                'pnr',
                'pnr.booked_by_id = agent.id AND pnr.booked_by_type = :role AND pnr.status = :status',
                { role: 'AGENT', status: PnrStatus.BOOKED }
            )
            .select([
                'agency.id',
                'agency.name',
                'agency.licenseNumber',
                'agency.contactPersonName',
                'agency.contactPersonNumber',
                'agency.markupValue',
                'agency.markupLimit',
            ])
            .addSelect('COUNT(pnr.id)', 'issuedtickets')
            .groupBy('agency.id')
            .orderBy('issuedtickets', 'DESC')
            .limit(10)
            .getRawMany();

        const highestPerformingAgencies = highestPerformingAgenciesRaw.map((agency) => ({
            agencyId: agency.agency_id,
            agencyName: agency.agency_name,
            issuedTickets: Number(agency.issuedtickets),
        }));

        const highestPerformingAgentsRaw = await agentRepo
            .createQueryBuilder('agent')
            .leftJoin(
                PnrEntity,
                'pnr',
                'pnr.booked_by_id = agent.id AND pnr.booked_by_type = :role AND pnr.status = :status',
                { role: 'AGENT', status: PnrStatus.BOOKED }
            )
            .select('agent.id', 'agentId')
            .addSelect("CONCAT(agent.first_name, ' ', agent.last_name)", 'agentName')
            .addSelect('COUNT(pnr.id)', 'issuedtickets')
            .groupBy('agent.id')
            .addGroupBy('agent.first_name')
            .addGroupBy('agent.last_name')
            .orderBy('issuedtickets', 'DESC')
            .limit(10)
            .getRawMany();

        const highestPerformingAgents = highestPerformingAgentsRaw.map((agent) => ({
            agentId: agent.agentId,
            agentName: agent.agentName,
            issuedTickets: Number(agent.issuedtickets),
        }));

        const mostIssuedAirlinesRaw = await flightRepo
            .createQueryBuilder('flight')
            .innerJoin(PnrEntity, 'pnr', 'pnr.id = flight.pnrId ' + 'AND pnr.status = :status', {
                status: PnrStatus.BOOKED,
            })
            .select('flight.airline', 'airline')
            .addSelect('COUNT(flight.id)', 'bookingcount')
            .groupBy('flight.airline')
            .orderBy('bookingcount', 'DESC')
            .limit(10)
            .getRawMany();

        const mostIssuedAirlines = mostIssuedAirlinesRaw.map((airline) => ({
            airlineCode: airline.airline,
            issuedTickets: Number(airline.bookingcount),
        }));

        return {
            totalIssuedTicketCount,
            totalBookedPnr: totalBookedPnrCount,
            totalUserCount: userCount,
            totalAgencyCount: agencyCount,
            totalAgentCount: agentCount,
            highestPerformingAgencies,
            highestPerformingAgents,
            totalSettlementRequests: 20,
            mostIssuedAirlines,
        };
    }
}
