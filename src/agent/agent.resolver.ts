import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { Logger, UseGuards } from '@nestjs/common';
import { AgentService } from '@/agent/agent.service';
import {
    CreateAgentRequest,
    CreateAgentResponse,
    GetAgentByIdResponse,
    GetAllAgentsResponse,
} from '@/agent/agent.schema';
import { AgentEntity } from '@/agent/agent.entity';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';

@Resolver()
@UseGuards(JwtAuthGuard)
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

    @Query(() => [AgentEntity])
    async getAllAgents(@Args('limit') limit: number, @Args('offset') offset: number): Promise<GetAllAgentsResponse> {
        try {
            const res = await this.service.getAllAgents(limit, offset);
            return {
                success: true,
                message: 'Agencies fetched successfully',
                agents: res.agents,
                total: res.total,
            };
        } catch (error) {
            this.logger.error('Error fetching agencies:', error);
            throw error;
        }
    }

    @Query(() => AgentEntity)
    async getAgentById(@Args('id') id: string): Promise<GetAgentByIdResponse | null> {
        try {
            const res = await this.service.getAgentById(id);
            if (!res) {
                this.logger.error('Agent not found with id: ' + id + '');
                return null;
            }
            return {
                success: true,
                message: 'Agent fetched successfully',
                agency: res,
            };
        } catch (error) {
            this.logger.error('Error fetching agency by id:', error);
            throw error;
        }
    }
}
