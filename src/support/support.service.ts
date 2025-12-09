import {
    ForbiddenException,
    Inject,
    Injectable,
    Logger,
    NotFoundException,
    UnauthorizedException,
} from '@nestjs/common';
import { PubSubEngine } from 'graphql-subscriptions';
import { SupportRepository } from '@/support/support.repository';
import {
    AssignTicketInput,
    CreateSupportTicketInput,
    SendChatMessageInput,
    UpdateSupportTicketStatusInput,
} from '@/support/support.schema';
import { NEW_SUPPORT_MESSAGE, PUB_SUB } from '@/support/support.constants';
import { UserTokenPayload } from '@/common/utils/token.util';
import { ChatType, SupportMessageSenderType, SupportTicketStatus } from '@/common/enum/support.enum';
import { UserRole } from '@/common/enum/user.enum';
import { AdminService } from '@/admin/admin.service';
import { UserService } from '@/user/user.service';
import { AgentService } from '@/agent/agent.service';
import { AdminRole } from '@/common/enum/admin.enum';
import { SettlementRepository } from '@/settlement/settlement.repository';

@Injectable()
export class SupportService {
    private readonly logger = new Logger(SupportService.name);

    constructor(
        private readonly supportRepository: SupportRepository,
        private readonly settlementRepository: SettlementRepository,
        private readonly adminService: AdminService,
        private readonly userService: UserService,
        private readonly agentService: AgentService,
        @Inject(PUB_SUB) private readonly pubSub: PubSubEngine
    ) {}

    async createTicket(input: CreateSupportTicketInput, userPayload: UserTokenPayload) {
        this.logger.log(`User ${userPayload.id} creating support ticket with title "${input.title}".`);
        let user;
        if (userPayload.role === UserRole.USER) {
            user = await this.userService.getUserById(userPayload.id);
        } else if (userPayload.role === UserRole.AGENT) {
            user = await this.agentService.getAgentById(userPayload.id);
        } else {
            throw new ForbiddenException('You are not allowed to create support tickets.');
        }

        if (!user) {
            throw new NotFoundException('User not found.');
        }

        return this.supportRepository.createSupportTicket(input, user, userPayload.role);
    }

    async sendMessage(input: SendChatMessageInput, user: UserTokenPayload) {
        let ticket;
        if (input.chatType == ChatType.SETTLEMENT) {
            ticket = await this.settlementRepository.findTicketById(input.ticketId);
            this.logger.log('ticket', ticket);
        } else {
            ticket = await this.supportRepository.findTicketById(input.ticketId);
        }
        if (!ticket) {
            throw new NotFoundException('Support ticket not found.');
        }
        if (ticket.status == SupportTicketStatus.CLOSED) {
            throw new NotFoundException('Ticket closed you cannot send the message.');
        }

        const isOwner = ticket.userId === user.id;
        const isAdmin = user.role === UserRole.ADMIN || user.role === UserRole.SUPERADMIN;
        const isAssignedAdmin = ticket.assignedAdminId === user.id;

        console.log({ ticket, user });
        console.log({ isOwner, isAdmin, isAssignedAdmin });

        if (!isOwner && !isAssignedAdmin && !isAdmin) {
            throw new UnauthorizedException('You do not have permission to send messages to this ticket.');
        }

        const senderType = isAdmin ? SupportMessageSenderType.ADMIN : SupportMessageSenderType.USER;
        const senderRole = isAdmin ? undefined : user.role;

        const message = await this.supportRepository.createChatMessage(input, user.id, senderType, senderRole);

        await this.pubSub.publish(NEW_SUPPORT_MESSAGE, {
            [NEW_SUPPORT_MESSAGE]: message,
        });

        this.logger.log(`Message sent to ticket ${input.ticketId} by ${senderType} ${user.id}`);

        return message;
    }

    async getTicketById(ticketId: string, user: UserTokenPayload) {
        const ticket = await this.supportRepository.findTicketById(ticketId);
        if (!ticket) {
            throw new NotFoundException('Support ticket not found.');
        }

        const isOwner = ticket.userId === user.id;
        const isAssignedAdmin = ticket.assignedAdminId === user.id;

        if (user.role === UserRole.ADMIN) {
            const admin = await this.adminService.getAdminById(user.id);
            if (admin?.role === AdminRole.SUPERADMIN) {
                return ticket;
            }
        }

        if (!isOwner && !isAssignedAdmin) {
            throw new UnauthorizedException('You do not have permission to access this ticket.');
        }

        return ticket;
    }

    async listMyTickets(user: UserTokenPayload, limit: number, offset: number) {
        if (user.role === UserRole.ADMIN) {
            const admin = await this.adminService.getAdminById(user.id);
            if (admin?.role === AdminRole.SUPERADMIN) {
                return this.supportRepository.findTicketsAsSuperAdmin(limit, offset);
            } else {
                return this.supportRepository.findTicketsByAssignedAdmin(user.id, limit, offset);
            }
        } else {
            return this.supportRepository.findTicketsByUserId(user.id, limit, offset);
        }
    }

    async updateTicketStatus(input: UpdateSupportTicketStatusInput, user: UserTokenPayload) {
        const ticket = await this.supportRepository.findTicketById(input.ticketId);
        if (!ticket) {
            throw new NotFoundException('Support ticket not found.');
        }

        const isAssignedAdmin = ticket.assignedAdminId === user.id;

        if (user.role === UserRole.ADMIN) {
            const admin = await this.adminService.getAdminById(user.id);
            if (admin?.role === AdminRole.SUPERADMIN) {
                this.logger.log(`Super Admin ${user.id} updating ticket ${ticket.id} status to ${input.status}.`);
                return this.supportRepository.updateTicketStatus(input.ticketId, input.status);
            }
        }

        if (!isAssignedAdmin) {
            throw new UnauthorizedException('You do not have permission to perform this action.');
        }

        this.logger.log(`Admin ${user.id} updating ticket ${ticket.id} status to ${input.status}.`);
        return this.supportRepository.updateTicketStatus(input.ticketId, input.status);
    }

    async assignTicket(input: AssignTicketInput, user: UserTokenPayload) {
        const ticket = await this.supportRepository.findTicketById(input.ticketId);
        if (!ticket) {
            throw new NotFoundException('Support ticket not found.');
        }

        const isAssignedAdmin = ticket.assignedAdminId === user.id;

        if (user.role === UserRole.ADMIN || user.role === UserRole.SUPERADMIN) {
            const admin = await this.adminService.getAdminById(user.id);
            if (admin?.role === AdminRole.SUPERADMIN || isAssignedAdmin) {
                this.logger.log(`Admin ${user.id} assigning ticket ${ticket.id} to admin ${input.assignedAdminId}.`);
                return this.supportRepository.assignTicket(input.ticketId, input.assignedAdminId);
            }
        }

        throw new UnauthorizedException('You do not have permission to perform this action.');
    }
}
