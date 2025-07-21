import { Module } from '@nestjs/common';
import { RevalidateResolver } from '@/lowfaresearch/lfs.resolver';
import { LfsService } from '@/lowfaresearch/lfs.service';
import { SabreUtil } from '@/common/utils/sabre.util';
import { XMLUtil } from '@/common/utils/xml.util';
import { DateUtil } from '@/common/utils/date-format.util';
import { AdapterModule } from '@/adapters/adapter.module';

@Module({
    imports: [AdapterModule],
    providers: [RevalidateResolver, LfsService, SabreUtil, XMLUtil, DateUtil],
})
export class RevalidateModule {}
