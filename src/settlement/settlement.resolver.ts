import { Args, Context, Mutation, Query, Resolver, ResolveField, Parent } from '@nestjs/graphql';
import { UserTokenPayload } from '@/common/utils/token.util';
import {
    CreateSettlementTicketInput,
    PaginatedSettlementTicketResponse,
    SettlementFilter,
    SettlementTicketResponse,
    UpdateSettlementTicketStatusInput,
} from '@/settlement/settlement.schema';
import { SettlementService } from '@/settlement/settlement.service';
import { PaginationRequest } from '@/common/schemas/common.schema';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { UseGuards } from '@nestjs/common';
import { SettlementEntity } from '@/settlement/settlement.entity';
import { SettlementRepository } from '@/settlement/settlement.repository';
import { SupportChatMessageEntity } from '@/support/entities/support-chat-message.entity';
import { AssignTicketInput, SupportTicketResponse, TicketOwner } from '@/support/support.schema';
import { UserRole } from '@/common/enum/user.enum';
import { UserService } from '@/user/user.service';
import { AgentService } from '@/agent/agent.service';
import { AdminService } from '@/admin/admin.service';
import { AdminEntity } from '@/admin/admin.entity';
import { Filter } from '@/pnr/pnr.schema';

@Resolver(() => SettlementEntity)
@UseGuards(JwtAuthGuard)
export class SettlementResolver {
    constructor(
        private readonly settlementService: SettlementService,
        private readonly settlementRepository: SettlementRepository,
        private readonly userService: UserService,
        private readonly agentService: AgentService,
        private readonly adminService: AdminService
    ) {}
    @Mutation(() => SettlementTicketResponse)
    @UseGuards(JwtAuthGuard)
    async createSettlementTicket(
        @Args('input') input: CreateSettlementTicketInput,
        @Context() context: { req: { user: UserTokenPayload } }
    ): Promise<SettlementTicketResponse> {
        const ticket = await this.settlementService.createTicket(input, context.req.user);
        return { success: true, message: 'Support ticket created successfully.', data: ticket };
    }

    @Mutation(() => SettlementTicketResponse)
    async updateSettlementTicketStatus(
        @Args('input') input: UpdateSettlementTicketStatusInput,
        @Context() context: { req: { user: UserTokenPayload } }
    ): Promise<SettlementTicketResponse> {
        const ticket = await this.settlementService.updateTicketStatus(input, context.req.user);
        if (!ticket) return { success: false, message: 'Ticket not found or you do not have permission to update it.' };
        return { success: true, message: 'Settlement ticket status updated successfully.', data: ticket };
    }
    @Mutation(() => SettlementTicketResponse)
    async assignTicket(
        @Args('input') input: AssignTicketInput,
        @Context() context: { req: { user: UserTokenPayload } }
    ): Promise<SettlementTicketResponse> {
        const ticket = await this.settlementService.assignTicket(input, context.req.user);
        if (!ticket) return { success: false, message: 'Ticket not found or you do not have permission to assign it.' };
        return { success: true, message: 'Ticket assigned successfully.', data: ticket };
    }
    @Query(() => PaginatedSettlementTicketResponse)
    async listMySettlementTickets(
        @Context() context: { req: { user: UserTokenPayload } },
        @Args('pagination') pagination: PaginationRequest,
        @Args('filter', { type: () => SettlementFilter, nullable: true }) filter?: SettlementFilter
    ): Promise<PaginatedSettlementTicketResponse> {
        const [data, total] = await this.settlementService.listMyTickets(
            context.req.user,
            pagination.limit,
            pagination.offset,
            filter
        );
        return { success: true, message: 'Support tickets fetched successfully.', data, total };
    }

    @Query(() => SettlementTicketResponse)
    async getSettlementById(
        @Context() context: { req: { user: UserTokenPayload } },
        @Args('id') id: string
    ): Promise<SettlementTicketResponse> {
        const data = await this.settlementService.getSettlementById(context.req.user, id);

        if (!data) {
            throw new Error(`Settlement ticket not found for PNR ID: ${id}`);
        }

        return { success: true, message: 'Support tickets fetched successfully.', data };
    }

    @ResolveField('messages', () => [SupportChatMessageEntity])
    async getMessages(@Parent() ticket: SettlementEntity): Promise<SupportChatMessageEntity[]> {
        return this.settlementRepository.messageRepository.find({ where: { ticketId: ticket.id } });
    }

    @ResolveField('user', () => TicketOwner, { nullable: true })
    async getUser(@Parent() ticket: SettlementEntity) {
        if (ticket.userType === UserRole.AGENT) return this.agentService.getAgentById(ticket.userId);
        return this.userService.getUserById(ticket.userId);
    }

    @ResolveField('assignedAdmin', () => AdminEntity, { nullable: true })
    async getAssignedAdmin(@Parent() ticket: SettlementEntity): Promise<AdminEntity | null> {
        if (!ticket.assignedAdminId) return null;
        return this.adminService.getAdminById(ticket.assignedAdminId);
    }
}
