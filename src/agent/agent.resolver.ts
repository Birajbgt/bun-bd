import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { InternalServerErrorException, Logger } from '@nestjs/common';
import { AgentService } from '@/agent/agent.service';
import { CreateAgentRequest, CreateAgentResponse } from '@/agent/agent.schema';
import { AgentEntity } from '@/agent/agent.entity';

@Resolver()
export class AgentResolver {
    private readonly logger = new Logger(AgentResolver.name);

    constructor(private readonly service: AgentService) {}

    @Mutation(() => CreateAgentResponse)
    async createAgent(@Args('input') input: CreateAgentRequest): Promise<CreateAgentResponse> {
        try {
            const id = await this.service.createAgent(input);
            return {
                success: true,
                message: 'Agency created successfully',
                id: id,
            };
        } catch (error) {
            this.logger.error('Error creating agency:', error);
            throw error;
        }
    }

    @Query(() => AgentEntity)
    async getAgencyById(@Args('id') id: string): Promise<AgentEntity | null> {
        try {
            const agent = await this.service.getAgentByEmail(id);
            if (!agent) {
                this.logger.error('Agent not found with id: ' + id + '');
                return null;
            }
            return agent;
        } catch (error) {
            this.logger.error('Error fetching agent by id:', error);
            throw new InternalServerErrorException('Could not fetch agent by id');
        }
    }
}
