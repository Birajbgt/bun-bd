import { Injectable, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { AgentEntity } from '@/agent/agent.entity';

@Injectable()
export class AgentRepository {
    private readonly logger = new Logger(AgentRepository.name);

    constructor(private readonly dataSource: DataSource) {}

    async createAgent(data: AgentEntity): Promise<string> {
        try {
            const agentRepo = this.dataSource.getRepository(AgentEntity);
            const agent = agentRepo.create(data);
            await agentRepo.save(agent);
            return agent.id;
        } catch (error) {
            this.logger.error('Error creating agent', error);
            throw error;
        }
    }

    async getAllAgents(limit?: number, offset?: number): Promise<[agents: AgentEntity[], total: number]> {
        try {
            const agentRepo = this.dataSource.getRepository(AgentEntity);
            return await agentRepo.findAndCount({
                skip: offset,
                take: limit,
                select: [
                    'id',
                    'firstName',
                    'middleName',
                    'lastName',
                    'email',
                    'nationality',
                    'secondaryEmail',
                    'secondaryPhone',
                    'phone',
                    'address',
                    'createdAt',
                    'isBlocked',
                    'isEmailVerified',
                    'isPhoneVerified',
                    'permissions',
                    'DocumentNumber',
                    'DocumentDate',
                ],
                order: { createdAt: 'DESC' },
            });
        } catch (error) {
            this.logger.error('Error fetching agents:', error);
            throw error;
        }
    }

    async findAllIds(): Promise<{ id: string }[]> {
        try {
            const agentRepo = this.dataSource.getRepository(AgentEntity);
            return await agentRepo.find({ select: ['id'] });
        } catch (error) {
            this.logger.error('Error fetching all agent ids:', error);
            throw error;
        }
    }

    async getAllAgentByAgency(
        agencyId: string,
        limit: number,
        offset: number
    ): Promise<[agents: AgentEntity[], total: number]> {
        try {
            const agentRepo = this.dataSource.getRepository(AgentEntity);
            return await agentRepo.findAndCount({
                where: { agencyId },
                skip: offset,
                take: limit,
                order: {
                    createdAt: 'DESC',
                },
                select: [
                    'id',
                    'firstName',
                    'middleName',
                    'lastName',
                    'email',
                    'phone',
                    'nationality',
                    'address',
                    'dateOfBirth',
                    'DocumentDate',
                    'DocumentNumber',
                    'secondaryEmail',
                    'secondaryPhone',
                    'isBlocked',
                    'blockExpireTimestamp',
                    'gender',
                    'agencyId',
                    'createdAt',
                    'permissions',
                ],
            });
        } catch (error) {
            this.logger.error(`Error fetching agents for agency ${agencyId}:`, error);
            throw error;
        }
    }

    async getAgentById(id: string): Promise<AgentEntity | null> {
        try {
            const agentRepo = this.dataSource.getRepository(AgentEntity);
            const agent = await agentRepo.findOne({
                where: {
                    id,
                },
                select: [
                    'id',
                    'firstName',
                    'middleName',
                    'lastName',
                    'email',
                    'phone',
                    'nationality',
                    'address',
                    'dateOfBirth',
                    'DocumentDate',
                    'DocumentNumber',
                    'secondaryEmail',
                    'secondaryPhone',
                    'gender',
                    'agencyId',
                    'createdAt',
                    'permissions',
                ],
            });

            if (!agent) {
                this.logger.warn(`Agent not found with ID: ${id}`);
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
            const agentRepo = this.dataSource.getRepository(AgentEntity);
            const agent = await agentRepo.findOne({
                where: { email },
                select: ['id', 'hashedPassword', 'twoFactorEnabled', 'email', 'isBlocked', 'blockExpireTimestamp'],
            });
            if (!agent) {
                this.logger.error('Agent not found with email: ' + email);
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
            const agentRepo = this.dataSource.getRepository(AgentEntity);
            await agentRepo.update(id, { twoFactorEnabled: enable });
        } catch (error) {
            this.logger.error(`Error updating 2FA status for agent ${id}:`, error);
            throw error;
        }
    }

    async updatePassword(id: string, newPassword: string): Promise<AgentEntity | null> {
        try {
            const agentRepo = this.dataSource.getRepository(AgentEntity);

            const agent = await agentRepo.findOne({ where: { id } });
            if (!agent) {
                this.logger.warn(`Agent with ID ${id} not found`);
                return null;
            }
            agent.hashedPassword = newPassword;

            await agentRepo.save(agent);

            return agent;
        } catch (error) {
            this.logger.error(`Error updating password for admin ${id}:`, error);
            throw error;
        }
    }

    async updatePermissions(id: string, permissions: string[]): Promise<AgentEntity> {
        const agentRepo = this.dataSource.getRepository(AgentEntity);
        const agent = await agentRepo.findOne({ where: { id } });
        if (!agent) {
            throw new Error(`Agent with ID ${id} not found`);
        }
        agent.permissions = permissions;
        return agentRepo.save(agent);
    }

    async updateProfile(id: string, input: Partial<AgentEntity>): Promise<AgentEntity | null> {
        try {
            const agentRepo = this.dataSource.getRepository(AgentEntity);
            const agent = await agentRepo.findOne({ where: { id } });
            if (!agent) {
                this.logger.warn(`Agent with ID ${id} not found`);
                return null;
            }
            await agentRepo.update(id, input);
            return agent;
        } catch (error) {
            this.logger.error(`Error updating profile for agent ${id}:`, error);
            throw error;
        }
    }

    async deleteAgent(id: string): Promise<boolean> {
        try {
            const agentRepo = this.dataSource.getRepository(AgentEntity);
            const result = await agentRepo.delete(id);
            const affected = result?.affected ?? 0;

            return affected > 0;
        } catch (error) {
            this.logger.error(`Error deleting agent ${id}:`, error);
            throw error;
        }
    }

    async blockAgent(id: string, blockExpireTimestamp: number): Promise<void> {
        const agentRepo = this.dataSource.getRepository(AgentEntity);
        const agent = await agentRepo.findOne({ where: { id } });
        if (!agent) {
            throw new Error(`Agent with id ${id} not found.`);
        }
        try {
            await agentRepo.update(id, { isBlocked: true, blockExpireTimestamp });
        } catch (error) {
            this.logger.error(`Error blocking agent ${id}:`, error);
            throw error;
        }
    }
    async blockAgentByAgency(id: string, blockExpireTimestamp: number, agencyId: string): Promise<void> {
        const agentRepo = this.dataSource.getRepository(AgentEntity);

        const agent = await agentRepo.findOne({ where: { id } });

        if (!agent) {
            throw Error('Agent not found.');
        }

        if (agent.agencyId !== agencyId) {
            throw new Error('You cannot block an agent not belonging to your agency.');
        }
        try {
            await agentRepo.update(id, {
                isBlocked: true,
                blockExpireTimestamp,
            });
        } catch (error) {
            this.logger.error(`Error blocking agent ${id}:`, error);
            throw new Error('Failed to block agent');
        }
    }

    async unblockAgent(id: string): Promise<void> {
        try {
            const agentRepo = this.dataSource.getRepository(AgentEntity);
            await agentRepo.update(id, { isBlocked: false, blockExpireTimestamp: null });
        } catch (error) {
            this.logger.error(`Error unblocking agent ${id}:`, error);
            throw error;
        }
    }
    async unblockAgentByAgency(id: string, agencyId: string): Promise<void> {
        const agentRepo = this.dataSource.getRepository(AgentEntity);

        const agent = await agentRepo.findOne({ where: { id } });

        if (!agent) {
            throw Error('Agent not found.');
        }

        if (agent.agencyId !== agencyId) {
            throw new Error('You cannot block an agent not belonging to your agency.');
        }
        try {
            await agentRepo.update(id, { isBlocked: false, blockExpireTimestamp: null });
        } catch (error) {
            this.logger.error(`Error blocking agent ${id}:`, error);
            throw new Error('Failed to block agent');
        }
    }
}
