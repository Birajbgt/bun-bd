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

    async getAgentByEmail(email: string): Promise<AgentEntity | null> {
        try {
            const agent = await this.repo.getAgentByEmail(email);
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
