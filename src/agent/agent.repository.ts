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

    async getAllAgents(limit: number, offset: number): Promise<[agents: AgentEntity[], total: number]> {
        try {
            const agentRepo = this.dataSource.getRepository(AgentEntity);
            return await agentRepo.findAndCount({
                skip: offset,
                take: limit,
                select: ['id', 'name', 'email', 'nationality', 'phone'],
            });
        } catch (error) {
            this.logger.error('Error fetching agents:', error);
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
                select: ['id', 'name', 'email', 'phone', 'nationality', 'address', 'dateOfBirth', 'gender'],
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

    async getAgentIdAndPasswordHashByEmail(email: string): Promise<Pick<AgentEntity, 'id' | 'hashedPassword'> | null> {
        try {
            const agentRepo = this.dataSource.getRepository(AgentEntity);
            const agent = await agentRepo.findOne({
                where: { email },
                select: ['id', 'hashedPassword'],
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
