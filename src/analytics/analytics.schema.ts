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
export class AirlineIssued {
    @Field(() => String)
    airlineCode: string;

    @Field(() => Int)
    issuedTickets: number;
}

@ObjectType()
export class AdminSummaryResponse {
    @Field(() => Int)
    totalIssuedTicketCount: number;

    @Field(() => [AgencyPerformance])
    highestPerformingAgencies: AgencyPerformance[];

    @Field(() => [AgentPerformance])
    highestPerformingAgents: AgentPerformance[];

    @Field(() => Int)
    totalBookedPnr: number;

    @Field(() => Int)
    totalSettlementRequests: number;

    @Field(() => Int)
    totalUserCount: number;

    @Field(() => Int)
    totalAgencyCount: number;

    @Field(() => Int)
    totalAgentCount: number;

    @Field(() => [AirlineIssued])
    mostIssuedAirlines: AirlineIssued[];
}
@ObjectType()
export class AdminAnalyticsResponse extends CommonResponse {
    @Field(() => AdminSummaryResponse)
    analytics: AdminSummaryResponse;
}
