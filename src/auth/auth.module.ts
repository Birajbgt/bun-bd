import { Module } from '@nestjs/common';
import { AuthResolver } from '@/auth/auth.resolver';
import { AuthService } from '@/auth/auth.service';
import { UserModule } from '@/user/user.module';
import { AdminModule } from '@/admin/admin.module';
import { AgentModule } from '@/agent/agent.module';
import { AgencyModule } from '@/agency/agency.module';
import { CommonModule } from '@/common/common.module';
import { TokenModule } from '@/tokens/token.module';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { GoogleStrategy } from '@/auth/google.strategy';

@Module({
    imports: [
        PassportModule.register({ session: false }),
        JwtModule.register({
            secret: process.env.JWT_SECRET,
            signOptions: { expiresIn: '1h' },
        }),
        UserModule,
        AdminModule,
        AgentModule,
        AgencyModule,
        CommonModule,
        TokenModule,
    ],
    exports: [AuthService],
    providers: [AuthResolver, AuthService, GoogleStrategy],
})
export class AuthModule {}
