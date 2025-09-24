import { Context, Query, Resolver } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { UserRole } from '@/common/enum/user.enum';
import { AnalyticsService } from '@/analytics/analytics.service';
import { AdminAnalyticsResponse, AgencyAnalyticsResponse } from '@/analytics/analytics.schema';
import GraphQLJSON from 'graphql-type-json';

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
}
