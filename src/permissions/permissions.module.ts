import { Module } from '@nestjs/common';
import { PermissionsService } from '@/permissions/permissions.service';
import { PermissionsResolver } from '@/permissions/permissions.resolver';
import { AdminModule } from '@/admin/admin.module';
import { AgencyModule } from '@/agency/agency.module';
import { AgentModule } from '@/agent/agent.module';
import { UserModule } from '@/user/user.module';
import { CacheModule } from '@nestjs/cache-manager';
import { JwtModule } from '@nestjs/jwt';
import { PermissionsGuard } from '@/permissions/permissions.guard';

@Module({
    imports: [AdminModule, AgencyModule, AgentModule, UserModule, CacheModule.register(), JwtModule.register({})],
    providers: [PermissionsService, PermissionsResolver, PermissionsGuard],
    exports: [PermissionsService, PermissionsGuard],
})
export class PermissionsModule {}
