import { Module } from '@nestjs/common';
import { RevalidateResolver } from '@/lowfaresearch/lfs.resolver';
import { LfsService } from '@/lowfaresearch/lfs.service';
import { SabreUtil } from '@/common/utils/sabre.util';
import { XMLUtil } from '@/common/utils/xml.util';

@Module({
    providers: [RevalidateResolver, LfsService, SabreUtil, XMLUtil],
})
export class RevalidateModule {}
