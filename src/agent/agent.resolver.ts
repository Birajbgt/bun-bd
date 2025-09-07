import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import {
    ForbiddenException,
    InternalServerErrorException,
    Logger,
    UnauthorizedException,
    UseGuards,
} from '@nestjs/common';
import { AgentService } from '@/agent/agent.service';
import {
    CreateAgentRequest,
    CreateAgentResponse,
    GetAgentByIdResponse,
    GetAllAgentsResponse,
    UpdateAgentProfileInput,
} from '@/agent/agent.schema';
import { AgentEntity } from '@/agent/agent.entity';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { AgencyEntity } from '@/agency/agency.entity';
import { CommonResponse } from '@/common/schemas/common.schema';
import { UserRole } from '@/common/enum/user.enum';

@Resolver()
@UseGuards(JwtAuthGuard)
export class AgentResolver {
    private readonly logger = new Logger(AgentResolver.name);

    constructor(private readonly service: AgentService) {}

    @Mutation(() => CreateAgentResponse)
    async createAgent(
        @Args('input') input: CreateAgentRequest,
        @Context() { req }: { req: { user: { id: string; role: string } } }
    ): Promise<CreateAgentResponse> {
        this.logger.log('Creating agent...');
        const role = req.user?.role;

        if (!role) {
            throw new InternalServerErrorException('User role not found in request');
        }

        if (role !== 'AGENCY' && role !== 'SUPER_ADMIN') {
            throw new ForbiddenException(`Role "${role}" is not allowed to create agents`);
        }
        const agencyId = req.user?.id;

        try {
            const id = await this.service.createAgent(input, agencyId);
            return {
                success: true,
                message: 'Agent created successfully',
                id: id,
            };
        } catch (error) {
            this.logger.error('Error creating agency:', error);
            throw error;
        }
    }

    @Query(() => [AgentEntity])
    async getAllAgents(
        @Args('limit') limit: number,
        @Args('offset') offset: number,
        @Context() { req }: { req: { user: { id: string; role: UserRole; email: string } } }
    ): Promise<GetAllAgentsResponse> {
        const role = req.user?.role;
        if (!role) {
            throw new InternalServerErrorException('User role not found in request');
        }
        try {
            const res = await this.service.getAllAgents(limit, offset, req.user);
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

    @Query(() => AgencyEntity)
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
                agent: res,
            };
        } catch (error) {
            this.logger.error('Error fetching agency by id:', error);
            throw error;
        }
    }

    @Query(() => GetAgentByIdResponse)
    @UseGuards(JwtAuthGuard)
    async getAgent(@Context() { req }: { req: { user: { id: string } } }): Promise<GetAgentByIdResponse> {
        const userId = req.user?.id;
        if (!userId) {
            throw new InternalServerErrorException('User id not found in request');
        }
        try {
            const agent = await this.service.getAgentById(userId);
            if (!agent) {
                throw new InternalServerErrorException('Agent not found in request');
            }
            return {
                success: true,
                message: 'Agent fetched successfully',
                agent: agent,
            };
        } catch (error) {
            this.logger.error('Error fetching agency by id:', error);
            throw error;
        }
    }

    @Mutation(() => GetAgentByIdResponse)
    @UseGuards(JwtAuthGuard)
    async updateAgentProfile(
        @Context() { req }: { req: { user: { id: string } } },
        @Args('input') input: UpdateAgentProfileInput
    ): Promise<GetAgentByIdResponse> {
        const userId = req.user.id;

        const res = await this.service.updateAgentProfile(userId, input);
        if (!res) {
            this.logger.error(`Agent not found with id from token: ${userId}`);
            throw new UnauthorizedException('Agent not found');
        }

        return {
            success: true,
            message: 'Agent updated successfully',
            agent: res,
        };
    }

    @Mutation(() => CommonResponse)
    @UseGuards(JwtAuthGuard)
    async deleteMyProfile(@Context() { req }: { req: { user: { id: string } } }): Promise<CommonResponse> {
        const userId = req.user.id;

        const success = await this.service.deleteMyProfile(userId);
        if (!success) {
            this.logger.error(`Agent not found with id from token: ${userId}`);
            throw new UnauthorizedException('Agent not found');
        }

        return {
            success: true,
            message: 'Agent deleted successfully',
        };
    }
}
