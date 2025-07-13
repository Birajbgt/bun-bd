import { Module } from '@nestjs/common';
import { BmfService } from '@/bfm/bfm.service';
import { BfmResolver } from '@/bfm/bfm.resolver';
import { SabreUtils } from '@/common/utils/sabre.util';
import { XmlFileReader } from '@/common/utils/xml-string.util';

@Module({
    providers: [BmfService, BfmResolver, SabreUtils, XmlFileReader],
})
export class BfmModule {}
