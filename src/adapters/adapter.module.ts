import { Module } from '@nestjs/common';
import { SabreAdapterService } from '@/adapters/sabre/bfm.adapter';
import { CommonModule } from '@/common/common.module';
import { SabreLfsAdapterService } from '@/adapters/sabre/lfs.adapter';
import { SabrePnrAdapterService } from '@/adapters/sabre/pnr.adapter';

@Module({
    imports: [CommonModule],
    providers: [SabreAdapterService, SabreLfsAdapterService, SabrePnrAdapterService],
    exports: [SabreAdapterService, SabreLfsAdapterService, SabrePnrAdapterService],
})
export class AdapterModule {}
