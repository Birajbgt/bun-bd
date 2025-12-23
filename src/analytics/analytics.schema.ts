import { ObjectType, Field, Int } from '@nestjs/graphql';
import { CommonResponse } from '@/common/schemas/common.schema';

@ObjectType()
export class AgencyPerformance {
    @Field(() => String)
    agencyId: string;

    @Field(() => String)
    agencyName: string;

    @Field(() => Int)
    issuedTickets: number;
}

@ObjectType()
export class AgentPerformance {
    @Field(() => String)
    agentId: string;

    @Field(() => String)
    agentName: string;

    @Field(() => Int)
    issuedTickets: number;
}
@ObjectType()
export class SettlementStatusSummary {
    @Field(() => Int, { nullable: true })
    OPEN?: number;

    @Field(() => Int, { nullable: true })
    CLOSED?: number;

    @Field(() => Int, { nullable: true })
    IN_PROGRESS?: number;

    @Field(() => Int, { nullable: true })
    RESOLVED?: number;

    @Field(() => Int, { nullable: true })
    ASSIGNED?: number;
}
@ObjectType()
export class AirlineIssued {
    @Field(() => String)
    airlineCode: string;

    @Field(() => Int)
    issuedTickets: number;
}

@ObjectType()
export class SummaryResponse {
    @Field(() => Int)
    totalIssuedTicketCount: number;

    @Field(() => Int)
    totalBookedPnr: number;

    @Field(() => Int)
    totalSettlementRequests: number;

    @Field(() => [AirlineIssued])
    mostIssuedAirlines: AirlineIssued[];

    @Field(() => SettlementStatusSummary, { nullable: true })
    settlementStatusSummary?: SettlementStatusSummary;
}
@ObjectType()
export class AdminSummaryResponse extends SummaryResponse {
    @Field(() => [AgencyPerformance])
    highestPerformingAgencies: AgencyPerformance[];

    @Field(() => [AgentPerformance])
    highestPerformingAgents: AgentPerformance[];

    @Field(() => Int)
    totalUserCount: number;

    @Field(() => Int)
    totalAgencyCount: number;

    @Field(() => Int)
    totalAgentCount: number;
}

@ObjectType()
export class AgencySummaryResponse extends SummaryResponse {
    @Field(() => [AgentPerformance])
    highestPerformingAgents: AgentPerformance[];

    @Field(() => Int)
    totalAgentCount: number;
}

@ObjectType()
export class AgentSummaryResponse extends SummaryResponse {}

@ObjectType()
export class AdminAnalyticsResponse extends CommonResponse {
    @Field(() => AdminSummaryResponse)
    analytics: AdminSummaryResponse;
}

@ObjectType()
export class AgencyAnalyticsResponse extends CommonResponse {
    @Field(() => AgencySummaryResponse)
    analytics: AgencySummaryResponse;
}
@ObjectType()
export class AgentAnalyticsResponse extends CommonResponse {
    @Field(() => AgentSummaryResponse)
    analytics: AgentSummaryResponse;
}

