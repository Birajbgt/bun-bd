import { Args, Context, Query, Resolver } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { UserRole } from '@/common/enum/user.enum';
import { AnalyticsService } from '@/analytics/analytics.service';
import { AdminAnalyticsResponse, AgencyAnalyticsResponse, AgentAnalyticsResponse } from '@/analytics/analytics.schema';

@Resolver()
export class AnalyticsResolver {
    constructor(private readonly service: AnalyticsService) {}

    @Query(() => AdminAnalyticsResponse)
    @UseGuards(JwtAuthGuard)
    getAdminAnalytics(@Context() context: { req: any }): Promise<AdminAnalyticsResponse> {
        const { req } = context;
        const role = req.user.role;
        if (role !== UserRole.ADMIN) {
            throw new Error('Only admins can View Analytics');
        }
        const userId = req.user.id;
        const user = { userId: userId, role: role };
        return this.service.adminAnalytics(user);
    }

    @Query(() => AgencyAnalyticsResponse)
    @UseGuards(JwtAuthGuard)
    getAgencyAnalytics(@Context() context: { req: any }): Promise<AgencyAnalyticsResponse> {
        const { req } = context;
        const role = req.user.role;
        if (role !== UserRole.AGENCY) {
            throw new Error('Only agency can View Analytics');
        }
        const userId = req.user.id;
        const user = { userId: userId, role: role };
        return this.service.agencyAnalytics(user);
    }
    @Query(() => AgencyAnalyticsResponse)
    @UseGuards(JwtAuthGuard)
    getAgentAnalytics(@Context() context: { req: any }): Promise<AgentAnalyticsResponse> {
        const { req } = context;
        const role = req.user.role;
        if (role !== UserRole.AGENT) {
            throw new Error('Only agent can View Analytics');
        }
        const userId = req.user.id;
        const user = { userId: userId, role: role };
        return this.service.agentAnalytics(user);
    }

    @Query(() => AgencyAnalyticsResponse)
    @UseGuards(JwtAuthGuard)
    getAgencyAnalyticsById(@Context() context: { req: any }, @Args('id') id: string): Promise<AgencyAnalyticsResponse> {
        const { req } = context;
        const role = req.user.role;
        if (role !== UserRole.ADMIN) {
            throw new Error('Only agency can View Analytics');
        }
        return this.service.agencyAnalyticsById(id);
    }
    @Query(() => AgencyAnalyticsResponse)
    @UseGuards(JwtAuthGuard)
    getAgentAnalyticsById(@Context() context: { req: any }, @Args('id') id: string): Promise<AgentAnalyticsResponse> {
        const { req } = context;
        const role = req.user.role;
        if (role !== UserRole.ADMIN || role !== UserRole.AGENCY) {
            throw new Error('Only agent can View Analytics');
        }
        return this.service.agentAnalyticsById(id);
    }
}
