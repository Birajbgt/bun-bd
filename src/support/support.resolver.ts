import { Args, Mutation, Query, Resolver, Subscription, Context, ResolveField, Parent } from '@nestjs/graphql';
import { UseGuards, Inject } from '@nestjs/common';
import { PubSubEngine } from 'graphql-subscriptions';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { UserTokenPayload } from '@/common/utils/token.util';
import { SupportService } from '@/support/support.service';
import {
    AssignTicketInput,
    CreateSupportTicketInput,
    PaginatedSupportTicketResponse,
    SendChatMessageInput,
    SupportChatMessageResponse,
    SupportTicketResponse,
    TicketOwner,
    UpdateSupportTicketStatusInput,
} from '@/support/support.schema';
import { NEW_SUPPORT_MESSAGE, PUB_SUB } from '@/support/support.constants';
import { PaginationRequest } from '@/common/schemas/common.schema';
import { SupportChatMessageEntity } from '@/support/entities/support-chat-message.entity';
import { SupportTicketEntity } from '@/support/entities/support-ticket.entity';
import { SupportRepository } from '@/support/support.repository';
import { UserService } from '@/user/user.service';
import { AdminService } from '@/admin/admin.service';
import { SupportMessageSenderType } from '@/common/enum/support.enum';
import { AdminEntity } from '@/admin/admin.entity';
import { AgentService } from '@/agent/agent.service';
import { UserRole } from '@/common/enum/user.enum';
import { AdminRole } from '@/common/enum/admin.enum';

@Resolver(() => SupportTicketEntity)
@UseGuards(JwtAuthGuard)
export class SupportResolver {
    constructor(
        private readonly supportService: SupportService,
        private readonly supportRepository: SupportRepository,
        private readonly userService: UserService,
        private readonly agentService: AgentService,
        private readonly adminService: AdminService,
        @Inject(PUB_SUB) private readonly pubSub: PubSubEngine
    ) {}

    @Mutation(() => SupportTicketResponse)
    async createSupportTicket(
        @Args('input') input: CreateSupportTicketInput,
        @Context() context: { req: { user: UserTokenPayload } }
    ): Promise<SupportTicketResponse> {
        const ticket = await this.supportService.createTicket(input, context.req.user);
        return { success: true, message: 'Support ticket created successfully.', data: ticket };
    }

    @Mutation(() => SupportChatMessageResponse)
    async sendChatMessage(
        @Args('input') input: SendChatMessageInput,
        @Context() context: { req: { user: UserTokenPayload } }
    ): Promise<SupportChatMessageResponse> {
        const message = await this.supportService.sendMessage(input, context.req.user);
        return { success: true, message: 'Message sent successfully.', data: message };
    }

    @Mutation(() => SupportTicketResponse)
    async updateSupportTicketStatus(
        @Args('input') input: UpdateSupportTicketStatusInput,
        @Context() context: { req: { user: UserTokenPayload } }
    ): Promise<SupportTicketResponse> {
        const ticket = await this.supportService.updateTicketStatus(input, context.req.user);
        if (!ticket) return { success: false, message: 'Ticket not found or you do not have permission to update it.' };
        return { success: true, message: 'Support ticket status updated successfully.', data: ticket };
    }

    @Mutation(() => SupportTicketResponse)
    async assignSupportTicket(
        @Args('input') input: AssignTicketInput,
        @Context() context: { req: { user: UserTokenPayload } }
    ): Promise<SupportTicketResponse> {
        const ticket = await this.supportService.assignTicket(input, context.req.user);
        if (!ticket) return { success: false, message: 'Ticket not found or you do not have permission to assign it.' };
        return { success: true, message: 'Ticket assigned successfully.', data: ticket };
    }

    @Query(() => SupportTicketResponse)
    async getSupportTicket(
        @Args('id') id: string,
        @Context() context: { req: { user: UserTokenPayload } }
    ): Promise<SupportTicketResponse> {
        const ticket = await this.supportService.getTicketById(id, context.req.user);
        return { success: true, message: 'Ticket fetched successfully.', data: ticket };
    }

    @Query(() => PaginatedSupportTicketResponse)
    async listMySupportTickets(
        @Context() context: { req: { user: UserTokenPayload } },
        @Args('pagination') pagination: PaginationRequest
    ): Promise<PaginatedSupportTicketResponse> {
        const [data, total] = await this.supportService.listMyTickets(
            context.req.user,
            pagination.limit,
            pagination.offset
        );
        return { success: true, message: 'Support tickets fetched successfully.', data, total };
    }

    @Subscription(() => SupportChatMessageEntity, {
        name: 'onNewMessage',
        filter: (payload, variables) => {
            return payload[NEW_SUPPORT_MESSAGE]?.ticketId === variables.ticketId;
        },
        resolve: (payload) => payload[NEW_SUPPORT_MESSAGE],
    })
    onNewMessage(@Args('ticketId') ticketId: string) {
        return this.pubSub.asyncIterableIterator(NEW_SUPPORT_MESSAGE);
    }

    @ResolveField('user', () => TicketOwner)
    async getUser(@Parent() ticket: SupportTicketEntity) {
        if (ticket.userType === UserRole.AGENT) return this.agentService.getAgentById(ticket.userId);
        return this.userService.getUserById(ticket.userId);
    }

    @ResolveField('assignedAdmin', () => AdminEntity, { nullable: true })
    async getAssignedAdmin(@Parent() ticket: SupportTicketEntity): Promise<AdminEntity | null> {
        if (!ticket.assignedAdminId) return null;
        return this.adminService.getAdminById(ticket.assignedAdminId);
    }

    @ResolveField('messages', () => [SupportChatMessageEntity])
    async getMessages(@Parent() ticket: SupportTicketEntity): Promise<SupportChatMessageEntity[]> {
        return this.supportRepository.messageRepository.find({ where: { ticketId: ticket.id } });
    }
}

@Resolver(() => SupportChatMessageEntity)
export class SupportChatMessageResolver {
    constructor(
        private readonly userService: UserService,
        private readonly adminService: AdminService,
        private readonly agentService: AgentService
    ) {}

    @ResolveField('userSender', () => TicketOwner, { nullable: true })
    async getUserSender(@Parent() message: SupportChatMessageEntity) {
        if (message.senderType !== SupportMessageSenderType.USER) return null;
        if (message.senderRole === UserRole.AGENT) return this.agentService.getAgentById(message.senderId);
        if (message.senderRole === UserRole.USER) return this.userService.getUserById(message.senderId);
        return null;
    }

    @ResolveField('adminSender', () => AdminEntity, { nullable: true })
    async getAdminSender(@Parent() message: SupportChatMessageEntity): Promise<AdminEntity | null> {
        if (message.senderType === SupportMessageSenderType.ADMIN)
            return this.adminService.getAdminById(message.senderId);
        return null;
    }
}
