import { Module } from '@nestjs/common';
import { CommonModule } from '@/common/common.module';
import { AnalyticsResolver } from '@/analytics/analytics.resolver';
import { AnalyticsService } from '@/analytics/analytics.service';
import { AnalyticsRepository } from '@/analytics/analytics.repository';

@Module({
    imports: [CommonModule],
    providers: [AnalyticsResolver, AnalyticsService, AnalyticsRepository],
})
export class AnalyticsModule {}
