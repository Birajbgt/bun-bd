import { Module } from '@nestjs/common';
import { BmfService } from '@/bfm/bfm.service';
import { BfmResolver } from '@/bfm/bfm.resolver';
import { NormalizeResponse } from '@/bfm/utils/normalize-response.util';
import { CommonModule } from '@/common/common.module';

@Module({
    imports: [CommonModule],
    providers: [BmfService, BfmResolver, NormalizeResponse],
})
export class BfmModule {}
