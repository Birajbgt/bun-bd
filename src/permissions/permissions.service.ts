import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { Cache } from 'cache-manager';
import { UserRole } from '@/common/enum/user.enum';
import { AdminService } from '@/admin/admin.service';
import { AgencyService } from '@/agency/agency.service';
import { AgentService } from '@/agent/agent.service';
import { UserService } from '@/user/user.service';
import { AdminRepository } from '@/admin/admin.repository';
import { AgencyRepository } from '@/agency/agency.repository';
import { AgentRepository } from '@/agent/agent.repository';
import { UserRepository } from '@/user/user.repository';
import { AdminEntity } from '@/admin/admin.entity';
import { AgencyEntity } from '@/agency/agency.entity';
import { AgentEntity } from '@/agent/agent.entity';
import { UserEntity } from '@/user/user.entity';

@Injectable()
export class PermissionsService {
    constructor(
        @Inject(CACHE_MANAGER) private readonly cacheManager: Cache,
        private readonly adminService: AdminService,
        private readonly agencyService: AgencyService,
        private readonly agentService: AgentService,
        private readonly userService: UserService,
        private readonly adminRepo: AdminRepository,
        private readonly agencyRepo: AgencyRepository,
        private readonly agentRepo: AgentRepository,
        private readonly userRepo: UserRepository
    ) {}

    async getUserPermissions(role: UserRole, userId: string): Promise<string[]> {
        const cacheKey = `permissions_${userId}`;
        const cachedPermissions = await this.cacheManager.get<string[]>(cacheKey);

        if (cachedPermissions) {
            return cachedPermissions;
        }

        const user = await this.findUser(role, userId);
        const permissions = user?.permissions || [];

        await this.cacheManager.set(cacheKey, permissions, 3600);
        return permissions;
    }

    async updateUserPermissions(role: UserRole, userId: string, permissions: string[]) {
        const user = await this.findUser(role, userId);
        if (!user) {
            throw new NotFoundException(`User with ID ${userId} and role ${role} not found.`);
        }

        let updatedUser: AdminEntity | AgencyEntity | AgentEntity | UserEntity | null = null;
        switch (role) {
            case UserRole.ADMIN:
                updatedUser = await this.adminRepo.updatePermissions(userId, permissions);
                break;
            case UserRole.AGENCY:
                updatedUser = await this.agencyRepo.updatePermissions(userId, permissions);
                break;
            case UserRole.AGENT:
                updatedUser = await this.agentRepo.updatePermissions(userId, permissions);
                break;
            case UserRole.USER:
                updatedUser = await this.userRepo.updatePermissions(userId, permissions);
                break;
            default:
                throw new NotFoundException(`Role ${role} not supported.`);
        }

        if (!updatedUser) {
            throw new NotFoundException(`User with ID ${userId} not found.`);
        }

        const cacheKey = `permissions_${userId}`;
        await this.cacheManager.del(cacheKey);

        return updatedUser;
    }

    private async findUser(role: UserRole, userId: string): Promise<{ permissions?: string[] } | null> {
        switch (role) {
            case UserRole.ADMIN:
                return this.adminService.getAdminById(userId);
            case UserRole.AGENCY:
                return this.agencyService.getAgencyById(userId);
            case UserRole.AGENT:
                return this.agentService.getAgentById(userId);
            case UserRole.USER:
                return this.userService.getUserById(userId);
            default:
                return null;
        }
    }
}
