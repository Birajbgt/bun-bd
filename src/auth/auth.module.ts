import { Module } from '@nestjs/common';
import { AuthResolver } from '@/auth/auth.resolver';
import { AuthService } from '@/auth/auth.service';
import { UserModule } from '@/user/user.module';
import { AdminModule } from '@/admin/admin.module';
import { AgentModule } from '@/agent/agent.module';
import { AgencyModule } from '@/agency/agency.module';
import { CommonModule } from '@/common/common.module';
import { TokenModule } from '@/tokens/token.module';

@Module({
    imports: [UserModule, AdminModule, AgentModule, AgencyModule, CommonModule, TokenModule],
    providers: [AuthResolver, AuthService],
})
export class AuthModule {}
