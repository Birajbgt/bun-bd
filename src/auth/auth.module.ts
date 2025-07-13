import { AuthResolver } from '@/auth/auth.resolver';
import { Module } from '@nestjs/common';
import { UserService } from '@/user/user.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { TokenUtil } from '@/common/utils/token.util';

@Module({
    imports: [
        ConfigModule.forRoot({ isGlobal: true }),
        JwtModule.registerAsync({
            imports: [ConfigModule],
            inject: [ConfigService],
            useFactory: (configService: ConfigService) => ({
                secret: configService.get<string>('JWT_SECRET'),
                signOptions: {
                    expiresIn: configService.get<string>('JWT_EXPIRES_IN'),
                },
            }),
        }),
    ],
    providers: [TokenUtil, AuthResolver, UserService],
    exports: [TokenUtil],
})
export class UserModule {}
