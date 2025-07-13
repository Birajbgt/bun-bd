import { Module } from '@nestjs/common';
import { AuthResolver } from '@/auth/auth.resolver';
import { AuthService } from '@/auth/auth.service';
import { UserService } from '@/user/user.service';
import { AdminService } from '@/admin/admin.service';
import { AgentService } from '@/agent/agent.service';
import { AgencyService } from '@/agency/agency.service';
import { TokenUtil } from '@/common/utils/token.util';

@Module({
    providers: [AuthResolver, AuthService, UserService, AdminService, AgentService, AgencyService, TokenUtil],
    exports: [],
})
export class AuthModule {}
