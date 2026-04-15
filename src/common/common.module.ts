import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule } from '@nestjs/config';
import { TokenUtil } from '@/common/utils/token.util';
import { BcryptUtil } from '@/common/utils/bcrypt.util';
import { SabreUtil } from '@/common/utils/sabre.util';
import { XMLUtil } from '@/common/utils/xml.util';
import { DateUtil } from '@/common/utils/date-format.util';
import { NormalizeResponse } from '@/common/utils/normalize-bfm-response.util';
import { NormalizeLfsResponse } from '@/common/utils/normalize-lfs-response.util';
import { MessageDto } from '@/common/dto/bfm.dto';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { CacheModule } from '@nestjs/cache-manager';
import { EmailUtil } from '@/common/utils/email.util';
import { NormalizePnrResponse } from '@/common/utils/normalize-pnr-response.util';
import { PnrRepository } from '@/pnr/pnr.repository';
import { AdminRepository } from '@/admin/admin.repository';
import { AgencyRepository } from '@/agency/agency.repository';
import { MarkupUtil } from '@/common/utils/markup.util';
import { FareRulesService } from '@/common/utils/fare-rule.util';
import { CacheUtil } from '@/common/utils/cache.utils';
import { AppConfigService } from '@/common/service/appConfig.service';

@Module({
    imports: [
        CacheModule.register({
            ttl: 0,
            max: 100,
            isGlobal: true,
        }),
        JwtModule,
        ConfigModule,
    ],
    providers: [
        TokenUtil,
        BcryptUtil,
        SabreUtil,
        XMLUtil,
        DateUtil,
        NormalizeResponse,
        NormalizeLfsResponse,
        NormalizePnrResponse,
        MessageDto,
        JwtAuthGuard,
        EmailUtil,
        PnrRepository,
        MarkupUtil,
        AdminRepository,
        AgencyRepository,
        FareRulesService,
        CacheUtil,
        AppConfigService,
    ],
    exports: [
        JwtModule,
        TokenUtil,
        BcryptUtil,
        SabreUtil,
        XMLUtil,
        EmailUtil,
        DateUtil,
        NormalizeResponse,
        NormalizeLfsResponse,
        NormalizePnrResponse,
        MessageDto,
        JwtAuthGuard,
        PnrRepository,
        MarkupUtil,
        AdminRepository,
        AgencyRepository,
        FareRulesService,
        CacheUtil,
        AppConfigService,
    ],
})
export class CommonModule {}
