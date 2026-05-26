import { forwardRef, Module } from '@nestjs/common';
import { SabreAdapterService } from '@/adapters/sabre/bfm.adapter';
import { CommonModule } from '@/common/common.module';
import { SabreLfsAdapterService } from '@/adapters/sabre/lfs.adapter';
import { SabrePnrAdapterService } from '@/adapters/sabre/pnr.adapter';
import { SabreTicketAdapterService } from '@/adapters/sabre/ticket.adapter';
import { PnrModule } from '@/pnr/pnr.module';

@Module({
    imports: [CommonModule, forwardRef(() => PnrModule)],
    providers: [SabreAdapterService, SabreLfsAdapterService, SabrePnrAdapterService, SabreTicketAdapterService],
    exports: [SabreAdapterService, SabreLfsAdapterService, SabrePnrAdapterService, SabreTicketAdapterService],
})
export class AdapterModule {}
