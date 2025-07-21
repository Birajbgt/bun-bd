import { Module } from '@nestjs/common';
import { SabreAdapterService } from '@/adapters/sabre/bfm.adapter';
import { CommonModule } from '@/common/common.module';

@Module({
    imports: [CommonModule],
    providers: [SabreAdapterService],
    exports: [SabreAdapterService],
})
export class AdapterModule {}
