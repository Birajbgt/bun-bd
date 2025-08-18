import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { BcryptUtil } from '@/common/utils/bcrypt.util';
import { plainToInstance } from 'class-transformer';
import { AgentRepository } from '@/agent/agent.repository';
import { Agent } from '@/agent/agent.entity';
import { CreateAgentRequest } from '@/agent/agent.schema';
import { AgencyRepository } from '@/agency/agency.repository';

@Injectable()
export class AgentService {
    private readonly logger = new Logger(AgentService.name);

    constructor(
        private readonly repo: AgentRepository,
        private readonly bcryptUtil: BcryptUtil,
        private readonly agencyRepo: AgencyRepository
    ) {}

    async createAgent(input: CreateAgentRequest, agency: any): Promise<string> {
        const agencyEntity = await this.agencyRepo.getAgencyById(agency?.id);
        console.log(agencyEntity);
        if (!agencyEntity) {
            throw new InternalServerErrorException('agency not found');
        }
        if (!agencyEntity.name) {
            throw new InternalServerErrorException('agency name not found');
        }
        try {
            const hashedPassword = await this.bcryptUtil.hashPassword(input.password);
            const agency = plainToInstance(Agent, {
                ...input,
                dateOfBirth: input.dateOfBirth ? new Date(input.dateOfBirth).getTime() : null,
                hashedPassword,
                name: agencyEntity.name,
            });
            return await this.repo.createAgent(agency);
        } catch (error) {
            this.logger.error('Error creating agent:', error);
            throw error;
        }
    }

    async getAllAgents(limit: number, offset: number): Promise<{ agents: Agent[]; total: number }> {
        try {
            const [agents, total] = await this.repo.getAllAgents(limit, offset);
            return { agents, total };
        } catch (error) {
            this.logger.error('Error fetching agents:', error);
            throw error;
        }
    }

    async getAgentById(id: string): Promise<Agent | null> {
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
    ): Promise<Pick<Agent, 'id' | 'hashedPassword' | 'twoFactorEnabled' | 'email'> | null> {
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
}
