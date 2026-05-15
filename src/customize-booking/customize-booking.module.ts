import { Module } from '@nestjs/common';
import { CommonModule } from '@/common/common.module';
import { CustomizeBookingResolver } from '@/customize-booking/customize-booking.resolver';
import { CustomizeBookingRepository } from '@/customize-booking/customize-booking.repository';
import { CustomizeBookingService } from '@/customize-booking/customize-booking.service';

@Module({
    imports: [CommonModule],
    providers: [CustomizeBookingResolver, CustomizeBookingRepository, CustomizeBookingService],
    exports: [],
})
export class CustomizeBookingModule {}
