import { Module } from '@nestjs/common';
import { SabreUtil } from '@/common/utils/sabre.util';
import { XMLUtil } from '@/common/utils/xml.util';
import { DateUtil } from '@/common/utils/date-format.util';
import { PnrResolver } from '@/pnr/pnr.resolver';
import { PnrService } from '@/pnr/pnr.service';
import { AdapterModule } from '@/adapters/adapter.module';
import { CommonModule } from '@/common/common.module';

@Module({
    imports: [AdapterModule, CommonModule],
    providers: [PnrResolver, PnrService, SabreUtil, XMLUtil, DateUtil],
})
export class PnrModule {}
