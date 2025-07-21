import { Module } from '@nestjs/common';
import { SabreAdapterService } from '@/adapters/sabre/bfm.adapter';
import { CommonModule } from '@/common/common.module';
import { SabreLfsAdapterService } from '@/adapters/sabre/lfs.adapter';

@Module({
    imports: [CommonModule],
    providers: [SabreAdapterService, SabreLfsAdapterService],
    exports: [SabreAdapterService, SabreLfsAdapterService],
})
export class AdapterModule {}
