import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { BcryptUtil } from '@/common/utils/bcrypt.util';
import { plainToClass, plainToInstance } from 'class-transformer';
import { AgentRepository } from '@/agent/agent.repository';
import { AgentEntity } from '@/agent/agent.entity';
import { CreateAgentRequest, UpdateAgentProfileInput } from '@/agent/agent.schema';
import { UserRole } from '@/common/enum/user.enum';
import { UserTokenPayload } from '@/common/utils/token.util';
import { assignDefaultPermissions } from '@/common/utils/permission.util';
import { QueryFailedError } from 'typeorm';
import { UpdatePermissionsInput } from '@/admin/admin.schema';
import { AgencyEntity } from '@/agency/agency.entity';

@Injectable()
export class AgentService {
    private readonly logger = new Logger(AgentService.name);

    constructor(
        private readonly repo: AgentRepository,
        private readonly bcryptUtil: BcryptUtil
    ) {}

    async createAgent(input: CreateAgentRequest, agencyId: string): Promise<string> {
        try {
            const hashedPassword = await this.bcryptUtil.hashPassword(input.password);
            const defaultPermissions = assignDefaultPermissions(UserRole.AGENT);

            const agency = plainToInstance(AgentEntity, {
                ...input,
                dateOfBirth: input.dateOfBirth ? new Date(input.dateOfBirth).getTime() : null,
                hashedPassword,
                agencyId: agencyId,
                permission: defaultPermissions,
            });
            return await this.repo.createAgent(agency);
        } catch (error) {
            if (error instanceof QueryFailedError) {
                if ((error as any).code === '23505') {
                    const detail = (error as any).detail as string;
                    const match = detail.match(/\(([^)]+)\)=\(([^)]+)\)/);
                    const field = match?.[1] || 'value';
                    const value = match?.[2] || '';
                    throw new Error(`Agent with ${field} (${value}) already exists`);
                }
            }
            throw error;
        }
    }

    async getAllAgents(
        limit: number,
        offset: number,
        user: UserTokenPayload
    ): Promise<{ agents: AgentEntity[]; total: number }> {
        if (user.role === UserRole.ADMIN) {
            const [agents, total] = await this.repo.getAllAgents(limit, offset);
            return { agents, total };
        }
        if (user.role === UserRole.AGENCY) {
            const agencyId = user.id;
            const [agents, total] = await this.repo.getAllAgentByAgency(agencyId, limit, offset);
            return { agents, total };
        }
        try {
            const [agents, total] = await this.repo.getAllAgents(limit, offset);
            return { agents, total };
        } catch (error) {
            this.logger.error('Error fetching agents:', error);
            throw error;
        }
    }

    async getAgentById(id: string): Promise<AgentEntity | null> {
        try {
            const agent = await this.repo.getAgentById(id);
            if (!agent) {
                this.logger.error('Agent not found');
                return null;
            }
            return agent;
        } catch (error) {
            this.logger.error('Error fetching agent by ID:', error);
            throw error;
        }
    }

    async getAgentIdAndPasswordHashByEmail(
        email: string
    ): Promise<Pick<
        AgentEntity,
        'id' | 'hashedPassword' | 'twoFactorEnabled' | 'email' | 'isBlocked' | 'blockExpireTimestamp'
    > | null> {
        try {
            const agent = await this.repo.getAgentIdAndPasswordHashByEmail(email);
            if (!agent) {
                this.logger.error('Agent not found for email: ' + email + '');
                return null;
            }
            return agent;
        } catch (error) {
            this.logger.error('Error fetching agent by email:', error);
            throw error;
        }
    }

    async updateTwoFactorStatus(id: string, enable: boolean): Promise<void> {
        try {
            await this.repo.updateTwoFactorStatus(id, enable);
        } catch (error) {
            this.logger.error(`Error updating 2FA status for agent ${id}:`, error);
            throw new InternalServerErrorException('Failed to update 2FA status');
        }
    }

    async findAllIds(): Promise<{ id: string }[]> {
        try {
            return await this.repo.findAllIds();
        } catch (error) {
            this.logger.error('Error fetching all agent ids:', error);
            throw new InternalServerErrorException('Failed to retrieve all agent ids');
        }
    }

    async updateAgentPassword(userId: string, hashedPassword: string): Promise<void> {
        await this.repo.updatePassword(userId, hashedPassword);
    }

    async updateAgentProfile(id: string, input: UpdateAgentProfileInput): Promise<AgentEntity | null> {
        try {
            const newProfile: Partial<AgentEntity> = plainToClass(AgentEntity, input);
            return await this.repo.updateProfile(id, newProfile);
        } catch (error) {
            this.logger.error(`Error updating profile for agent ${id}:`, error);
            throw new InternalServerErrorException('Failed to update profile');
        }
    }

    async deleteMyProfile(id: string): Promise<boolean> {
        try {
            return await this.repo.deleteAgent(id);
        } catch (error) {
            this.logger.error(`Error deleting agent ${id}:`, error);
            throw new InternalServerErrorException('Failed to delete profile');
        }
    }

    async blockAgent(id: string, blockExpireTimestamp: number): Promise<void> {
        try {
            await this.repo.blockAgent(id, blockExpireTimestamp);
        } catch (error) {
            this.logger.error(`Error blocking agent ${id}:`, error);
            throw new InternalServerErrorException('Failed to block agent');
        }
    }
    async blockAgentByAgency(id: string, blockExpireTimestamp: number, agencyId: string): Promise<void> {
        try {
            await this.repo.blockAgentByAgency(id, blockExpireTimestamp, agencyId);
        } catch (error) {
            this.logger.error(`Error blocking agent ${id}:`, error);
            throw new InternalServerErrorException('Failed to block agent');
        }
    }

    async unblockAgent(id: string): Promise<void> {
        try {
            await this.repo.unblockAgent(id);
        } catch (error) {
            this.logger.error(`Error unblocking agent ${id}:`, error);
            throw new InternalServerErrorException('Failed to unblock agent');
        }
    }
    async unblockAgentByAgency(id: string, agencyId: string): Promise<void> {
        try {
            await this.repo.unblockAgentByAgency(id, agencyId);
        } catch (error) {
            this.logger.error(`Error blocking agent ${id}:`, error);
            throw new InternalServerErrorException('Failed to block agent');
        }
    }
    async updateAgentPermission(input: UpdatePermissionsInput): Promise<AgentEntity | null> {
        return await this.repo.updatePermissions(input.id, input.permission ?? []);
    }
}
