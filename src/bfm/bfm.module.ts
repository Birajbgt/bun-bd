import { Module } from '@nestjs/common';
import { BmfService } from '@/bfm/bfm.service';
import { BfmResolver } from '@/bfm/bfm.resolver';
import { SabreUtil } from '@/common/utils/sabre.util';
import { XMLUtil } from '@/common/utils/xml.util';
import { NormalizeResponse } from '@/bfm/utils/normalize-response.util';

@Module({
    providers: [BmfService, BfmResolver, SabreUtil, XMLUtil, NormalizeResponse],
})
export class BfmModule {}
