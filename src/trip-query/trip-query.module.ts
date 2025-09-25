import { Module } from '@nestjs/common';
import { CommonModule } from '@/common/common.module';
import { TripQueryResolver } from '@/trip-query/trip-query.resolver';
import { TripQueryService } from '@/trip-query/trip-query.service';
import { TripQueryRepository } from '@/trip-query/trip-query.repository';

@Module({
    imports: [CommonModule],
    providers: [TripQueryResolver, TripQueryService, TripQueryRepository],
    exports: [],
})
export class TripQueryModule {}
