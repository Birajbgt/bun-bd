import { forwardRef, Module } from '@nestjs/common';
import { PnrResolver } from '@/pnr/pnr.resolver';
import { PnrService } from '@/pnr/pnr.service';
import { AdapterModule } from '@/adapters/adapter.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PnrEntity } from '@/pnr/pnr.entity';
import { PnrRepository } from '@/pnr/pnr.repository';
import { PnrPassengerEntity } from '@/pnr-passenger/pnr-passenger.entity';
import { CommonModule } from '@/common/common.module';
import { AuthModule } from '@/auth/auth.module';
import { TtlModule } from '@/ttl/ttl.module';
import { NotificationModule } from '@/notification/notification.module';

@Module({
    imports: [
        forwardRef(() => AdapterModule),
        TypeOrmModule.forFeature([PnrEntity, PnrPassengerEntity]),
        CommonModule,
        AuthModule,
        TtlModule,
        NotificationModule,
    ],
    providers: [PnrResolver, PnrService, PnrRepository],
    exports: [PnrService],
})
export class PnrModule {}
