import { Injectable, Logger } from '@nestjs/common';
import { BcryptUtil } from '@/common/utils/bcrypt.util';
import { plainToInstance } from 'class-transformer';
import { AgentRepository } from '@/agent/agent.repository';
import { AgentEntity } from '@/agent/agent.entity';
import { CreateAgentRequest } from '@/agent/agent.schema';

@Injectable()
export class AgentService {
    private readonly logger = new Logger(AgentService.name);

    constructor(
        private readonly repo: AgentRepository,
        private readonly bcryptUtil: BcryptUtil
    ) {}

    async createAgent(input: CreateAgentRequest): Promise<string> {
        try {
            const hashedPassword = await this.bcryptUtil.hashPassword(input.password);
            const agency = plainToInstance(AgentEntity, {
                ...input,
                hashedPassword,
            });
            return await this.repo.createAgent(agency);
        } catch (error) {
            this.logger.error('Error creating agent:', error);
            throw error;
        }
    }

    async getAllAgents(limit: number, offset: number): Promise<{ agents: AgentEntity[]; total: number }> {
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

    async getAgentIdAndPasswordHashByEmail(email: string): Promise<Pick<AgentEntity, 'id' | 'hashedPassword'> | null> {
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
}
