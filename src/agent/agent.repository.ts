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

    async getAgentByEmail(email: string): Promise<AgentEntity | null> {
        try {
            const agentRepo = this.dataSource.getRepository(AgentEntity);
            const agent = await agentRepo.findOneBy({
                email,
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
}
