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
    BlockAgentInput,
    UnblockAgentInput,
    BlockAgentResponse,
    UnblockAgentResponse,
} from '@/agent/agent.schema';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { UserRole } from '@/common/enum/user.enum';
import { AdminService } from '@/admin/admin.service';
import { RequiredPermissions } from '@/permissions/permissions.decorator';
import { Permissions } from '@/permissions/permissions.constants';
import { UpdatePermissionsInput } from '@/admin/admin.schema';

@Resolver()
@UseGuards(JwtAuthGuard)
export class AgentResolver {
    private readonly logger = new Logger(AgentResolver.name);

    constructor(
        private readonly service: AgentService,
        private readonly adminService: AdminService
    ) {}

    @Mutation(() => CreateAgentResponse)
    @RequiredPermissions(Permissions.AGENT_CREATE)
    async createAgent(
        @Args('input') input: CreateAgentRequest,
        @Context() { req }: { req: { user: { id: string; role: string } } }
    ): Promise<CreateAgentResponse> {
        this.logger.log('Creating agent...');
        const role = req.user?.role;
        if (!role) {
            throw new InternalServerErrorException('User role not found in request');
        }
        if (role !== 'AGENCY') {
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

    @Query(() => GetAllAgentsResponse)
    @RequiredPermissions(Permissions.AGENT_READ)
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
            this.logger.log('Retrieving all agents...', res);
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

    @Query(() => GetAgentByIdResponse)
    @RequiredPermissions(Permissions.AGENT_READ)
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
    @RequiredPermissions(Permissions.AGENT_READ)
    async getAgent(@Context() { req }: { req: { user: { id: string } } }): Promise<GetAgentByIdResponse> {
        const userId = req.user?.id;
        if (!userId) {
            throw new InternalServerErrorException('User id not found in request');
        }
        const agent = await this.service.getAgentById(userId);
        if (!agent) {
            throw new InternalServerErrorException('Agent not found in request');
        }
        return {
            success: true,
            message: 'Agent fetched successfully',
            agent: agent,
        };
    }

    @Mutation(() => GetAgentByIdResponse)
    @UseGuards(JwtAuthGuard)
    @RequiredPermissions(Permissions.AGENT_UPDATE)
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

    @Mutation(() => GetAgentByIdResponse)
    @UseGuards(JwtAuthGuard)
    @RequiredPermissions(Permissions.AGENT_MANAGE)
    async updateAgentPermission(
        @Context() { req }: { req: { user: { id: string } } },
        @Args('input') input: UpdatePermissionsInput
    ): Promise<GetAgentByIdResponse> {
        const userId = req.user.id;

        const res = await this.service.updateAgentPermission(input);
        if (!res) {
            this.logger.error(`Agent not found with id from token: ${userId}`);
            throw new UnauthorizedException('Agent not found');
        }

        return {
            success: true,
            message: 'Agent Permission updated successfully',
            agent: res,
        };
    }

    @Mutation(() => BlockAgentResponse)
    @RequiredPermissions(Permissions.AGENT_MANAGE)
    async blockAgent(@Args('input') input: BlockAgentInput, @Context() context: any): Promise<BlockAgentResponse> {
        const { req } = context;
        const userId = req.user?.id;
        const userRole = req.user?.role;

        if (!userId) {
            throw new UnauthorizedException('User not authenticated.');
        }

        if (userRole === UserRole.ADMIN) {
            const isSuperAdmin = await this.adminService.checkSuperadmin(userId);
            if (isSuperAdmin) {
                await this.service.blockAgent(input.id, input.blockExpireTimestamp);
                return { success: true, message: 'Agent blocked successfully' };
            }
        }
        if (userRole === UserRole.AGENCY) {
            await this.service.blockAgentByAgency(input.id, input.blockExpireTimestamp, userId);
            return {
                success: true,
                message: 'Agent blocked successfully',
            };
        }
        throw new UnauthorizedException('You do not have permission to block this agent.');
    }

    @Mutation(() => UnblockAgentResponse)
    @RequiredPermissions(Permissions.AGENT_MANAGE)
    async unblockAgent(
        @Args('input') input: UnblockAgentInput,
        @Context() context: any
    ): Promise<UnblockAgentResponse> {
        const { req } = context;
        const userRole = req.user?.role;
        const userId = req.user?.id;

        if (!userId) {
            throw new UnauthorizedException('User not authenticated.');
        }

        if (userRole === UserRole.ADMIN) {
            const isSuperAdmin = await this.adminService.checkSuperadmin(userId);
            if (isSuperAdmin) {
                await this.service.unblockAgent(input.id);
                return { success: true, message: 'Agent blocked successfully' };
            }
        }
        if (userRole === UserRole.AGENCY) {
            await this.service.unblockAgentByAgency(input.id, userId);
            return {
                success: true,
                message: 'Agent blocked successfully',
            };
        }
        throw new UnauthorizedException('You do not have permission to block this agent.');
    }
}
