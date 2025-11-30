import { Module } from '@nestjs/common';
import { CommonModule } from '@/common/common.module';
import { TripResolver } from '@/trip/trip.resolver';
import { TripService } from '@/trip/trip.service';
import { TripRepository } from '@/trip/trip.repository';
import { NotificationModule } from '@/notification/notification.module';

@Module({
    imports: [CommonModule, NotificationModule],
    providers: [TripResolver, TripService, TripRepository],
    exports: [],
})
export class TripModule {}
