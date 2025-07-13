import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { AgentEntity } from '@/agent/agent.entity';

@Injectable()
export class AgentService {
    constructor(private readonly dataSource: DataSource) {}

    async getAgentById(id: string): Promise<AgentEntity> {
        const agentRepo = this.dataSource.getRepository(AgentEntity);
        const agent = await agentRepo.findOneBy({
            id: id,
        });

        if (!agent) {
            throw new Error('Agent not found');
        }
        return agent;
    }

    async getAgentByEmail(email: string): Promise<AgentEntity> {
        const agentRepo = this.dataSource.getRepository(AgentEntity);
        const agent = await agentRepo.findOneBy({
            email,
        });
        if (!agent) {
            throw new Error('Agent not found');
        }
        return agent;
    }
}
