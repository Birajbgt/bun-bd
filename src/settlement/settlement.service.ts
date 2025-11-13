import { ForbiddenException, Injectable, Logger, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { UserTokenPayload } from '@/common/utils/token.util';
import { UserRole } from '@/common/enum/user.enum';
import { UserService } from '@/user/user.service';
import { AgentService } from '@/agent/agent.service';
import { SettlementRepository } from '@/settlement/settlement.repository';
import { CreateSettlementTicketInput, SettlementFilter } from '@/settlement/settlement.schema';
import { AssignTicketInput, UpdateSupportTicketStatusInput } from '@/support/support.schema';
import { AdminRole } from '@/common/enum/admin.enum';
import { AdminService } from '@/admin/admin.service';
import { NotificationService } from '@/notification/notification.service';

@Injectable()
export class SettlementService {
    private readonly logger = new Logger(SettlementService.name);
    constructor(
        private readonly settlementRepository: SettlementRepository,
        private readonly userService: UserService,
        private readonly agentService: AgentService,
        private readonly adminService: AdminService,
        private readonly notification: NotificationService
    ) {}

    async createTicket(input: CreateSettlementTicketInput, userPayload: UserTokenPayload) {
        this.logger.log(`User ${userPayload.id} creating support ticket with title "${input.title}".`);
        try {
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
            this.logger.log(`User ${userPayload.id} creating ticket`);
            const res = await this.settlementRepository.createSettlementTicket(input, user, userPayload.role);

            const notification = {
                title: input.title,
                body: input.initialMessage,
            };

            await this.notification.sendNotificationToSuperAdmin(notification);

            return res;
        } catch (error) {
            this.logger.error(`Error creating settlement ticket: ${error.message}`);

            if (error.message?.includes('already exists')) {
                throw new Error(error.message);
            }
            throw new Error('Failed to create settlement ticket. Please try again later.');
        }
    }

    async updateTicketStatus(input: UpdateSupportTicketStatusInput, user: UserTokenPayload) {
        const ticket = await this.settlementRepository.findTicketById(input.ticketId);
        if (!ticket) {
            throw new NotFoundException('Support ticket not found.');
        }

        const isAssignedAdmin = ticket.assignedAdminId === user.id;

        if (user.role === UserRole.ADMIN) {
            const admin = await this.adminService.getAdminById(user.id);
            if (admin?.role === AdminRole.SUPERADMIN) {
                this.logger.log(`Super Admin ${user.id} updating ticket ${ticket.id} status to ${input.status}.`);
                return this.settlementRepository.updateTicketStatus(input.ticketId, input.status);
            }
        }

        if (!isAssignedAdmin) {
            throw new UnauthorizedException('You do not have permission to perform this action.');
        }

        this.logger.log(`Admin ${user.id} updating ticket ${ticket.id} status to ${input.status}.`);
        return this.settlementRepository.updateTicketStatus(input.ticketId, input.status);
    }

    async listMyTickets(user: UserTokenPayload, limit: number, offset: number, filter?: SettlementFilter) {
        if (user.role === UserRole.ADMIN) {
            const admin = await this.adminService.getAdminById(user.id);
            if (admin?.role === AdminRole.SUPERADMIN) {
                return this.settlementRepository.findTicketsAsSuperAdmin(limit, offset, filter);
            } else {
                return this.settlementRepository.findTicketsByAssignedAdmin(user.id, limit, offset, filter);
            }
        } else {
            return this.settlementRepository.findTicketsByUserId(user.id, limit, offset, filter);
        }
    }
    async getSettlementById(user: UserTokenPayload, id: string) {
        return this.settlementRepository.findTicketsById(id);
    }
    async assignTicket(input: AssignTicketInput, user: UserTokenPayload) {
        const ticket = await this.settlementRepository.findTicketById(input.ticketId);
        if (!ticket) {
            throw new NotFoundException('Support ticket not found.');
        }

        const isAssignedAdmin = ticket.assignedAdminId === user.id;

        if (user.role === UserRole.ADMIN || user.role === UserRole.SUPERADMIN) {
            const admin = await this.adminService.getAdminById(user.id);
            if (admin?.role === AdminRole.SUPERADMIN || isAssignedAdmin) {
                this.logger.log(`Admin ${user.id} assigning ticket ${ticket.id} to admin ${input.assignedAdminId}.`);
                return this.settlementRepository.assignTicket(input.ticketId, input.assignedAdminId);
            }
        }

        throw new UnauthorizedException('You do not have permission to perform this action.');
    }
}
