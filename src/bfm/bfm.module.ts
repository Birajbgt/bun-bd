import { Module } from '@nestjs/common';
import { BmfService } from '@/bfm/bfm.service';
import { BfmResolver } from '@/bfm/bfm.resolver';
import { NormalizeResponse } from '@/common/utils/normalize-bfm-response.util';
import { CommonModule } from '@/common/common.module';
import { AdapterModule } from '@/adapters/adapter.module';

@Module({
    imports: [CommonModule, AdapterModule],
    providers: [BmfService, BfmResolver, NormalizeResponse],
    exports: [BmfService],
})
export class BfmModule {}
