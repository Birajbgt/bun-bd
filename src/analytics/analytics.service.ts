import { Injectable, UnauthorizedException } from '@nestjs/common';
import { AnalyticsRepository } from '@/analytics/analytics.repository';
import { UserRole } from '@/common/enum/user.enum';
import { AdminAnalyticsResponse, AgencyAnalyticsResponse, AgentAnalyticsResponse } from '@/analytics/analytics.schema';

@Injectable()
export class AnalyticsService {
    constructor(private readonly repo: AnalyticsRepository) {}

    async adminAnalytics(user: { userId: string; role: UserRole }): Promise<AdminAnalyticsResponse> {
        if (user.role !== UserRole.ADMIN) {
            throw new UnauthorizedException('You do not have permission to perform this action');
        }

        const analyticsData = await this.repo.adminAnalytics(user.userId);
        console.log(analyticsData);

        return {
            success: true,
            message: 'Successfully fetched admin analytics data',
            analytics: analyticsData,
        };
    }
    async agencyAnalytics(user: { userId: string; role: UserRole }): Promise<AgencyAnalyticsResponse> {
        if (user.role !== UserRole.AGENCY) {
            throw new UnauthorizedException('You do not have permission to perform this action');
        }

        const analyticsData = await this.repo.agencyAnalytics(user.userId);
        console.log(analyticsData);

        return {
            success: true,
            message: 'Successfully  fetched agency analytics',
            analytics: analyticsData,
        };
    }
    async agentAnalytics(user: { userId: string; role: UserRole }): Promise<AgentAnalyticsResponse> {
        if (user.role !== UserRole.AGENT) {
            throw new UnauthorizedException('You do not have permission to perform this action');
        }

        const analyticsData = await this.repo.agentAnalytics(user.userId);
        console.log(analyticsData);

        return {
            success: true,
            message: 'Successfully fetched agent analytics',
            analytics: analyticsData,
        };
    }

    async agencyAnalyticsById(agencyId: string): Promise<AgencyAnalyticsResponse> {
        const analyticsData = await this.repo.agencyAnalytics(agencyId);
        console.log(analyticsData);

        return {
            success: true,
            message: 'Successfully  fetched agency analytics',
            analytics: analyticsData,
        };
    }
    async agentAnalyticsById(agentId: string): Promise<AgentAnalyticsResponse> {
        const analyticsData = await this.repo.agentAnalytics(agentId);
        console.log(analyticsData);

        return {
            success: true,
            message: 'Successfully fetched agent analytics',
            analytics: analyticsData,
        };
    }
}
