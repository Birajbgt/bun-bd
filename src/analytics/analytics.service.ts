import { Injectable, UnauthorizedException } from '@nestjs/common';
import { AnalyticsRepository } from '@/analytics/analytics.repository';
import { UserRole } from '@/common/enum/user.enum';
import { AdminAnalyticsResponse } from '@/analytics/analytics.schema';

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
            message: 'Successfully logged in',
            analytics: analyticsData,
        };
    }
    async agencyAnalytics(user: { userId: string; role: UserRole }) {
        if (user.role !== UserRole.AGENCY) {
            throw new UnauthorizedException('You do not have permission to perform this action');
        }

        const analyticsData = await this.repo.agencyAnalytics(user.userId);
        console.log(analyticsData);

        return {
            success: true,
            message: 'Successfully logged in',
            analytics: analyticsData,
        };
    }
}
