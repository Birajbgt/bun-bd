import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule } from '@nestjs/config';
import { TokenUtil } from '@/common/utils/token.util';
import { BcryptUtil } from '@/common/utils/bcrypt.util';
import { SabreUtil } from '@/common/utils/sabre.util';
import { XMLUtil } from '@/common/utils/xml.util';
import { DateUtil } from '@/common/utils/date-format.util';
import { NormalizeResponse } from '@/common/utils/normalize-bfm-response.util';

@Module({
    imports: [JwtModule, ConfigModule],
    providers: [TokenUtil, BcryptUtil, SabreUtil, XMLUtil, DateUtil, NormalizeResponse],
    exports: [TokenUtil, BcryptUtil, SabreUtil, XMLUtil, DateUtil, NormalizeResponse],
})
export class CommonModule {}
