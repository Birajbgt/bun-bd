import { Injectable, Logger, Inject, UnauthorizedException, NotFoundException } from '@nestjs/common';
import { PubSubEngine } from 'graphql-subscriptions';
import { SupportRepository } from '@/support/support.repository';
import { CreateSupportTicketInput, SendChatMessageInput, UpdateSupportTicketStatusInput } from '@/support/support.schema';
import { UserEntity } from '@/user/user.entity';
import { NEW_SUPPORT_MESSAGE, PUB_SUB } from '@/support/support.constants';
import { UserTokenPayload } from '@/common/utils/token.util';
import { SupportMessageSenderType } from '@/common/enum/support.enum';
import { UserRole } from '@/common/enum/user.enum';

@Injectable()
export class SupportService {
    private readonly logger = new Logger(SupportService.name);

    constructor(
        private readonly supportRepository: SupportRepository,
        @Inject(PUB_SUB) private readonly pubSub: PubSubEngine,
    ) {}

    async createTicket(input: CreateSupportTicketInput, user: UserEntity) {
        this.logger.log(`User ${user.id} creating support ticket with title "${input.title}".`);
        return this.supportRepository.createSupportTicket(input, user);
    }

    async sendMessage(input: SendChatMessageInput, user: UserTokenPayload) {
        const ticket = await this.supportRepository.findTicketById(input.ticketId);

        if (!ticket) {
            throw new NotFoundException('Support ticket not found.');
        }

        const isUserTicketOwner = ticket.userId === user.id;
        const isAdmin = user.role === UserRole.ADMIN 

        if (!isUserTicketOwner && !isAdmin) {
            throw new UnauthorizedException('You do not have permission to access this ticket.');
        }

        const senderType =
            user.role === UserRole.ADMIN 
                ? SupportMessageSenderType.ADMIN
                : SupportMessageSenderType.USER;

        const message = await this.supportRepository.createChatMessage(input, user.id, senderType);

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

        const isUserTicketOwner = ticket.userId === user.id;
        const isAdmin = user.role === UserRole.ADMIN 

        if (!isUserTicketOwner && !isAdmin) {
            throw new UnauthorizedException('You do not have permission to access this ticket.');
        }

        return ticket;
    }

    async listMyTickets(user: UserTokenPayload, limit: number, offset: number) {
        if (user.role === UserRole.ADMIN ) {
            // Admins can see all tickets for now, this could be changed to assigned tickets
            return this.supportRepository.ticketRepository.findAndCount({
                order: { createdAt: 'DESC' },
                take: limit,
                skip: offset,
            });
        } else {
            return this.supportRepository.findTicketsByUserId(user.id, limit, offset);
        }
    }

    async updateTicketStatus(input: UpdateSupportTicketStatusInput, user: UserTokenPayload) {
        if (user.role !== UserRole.ADMIN) {
            throw new UnauthorizedException('You do not have permission to perform this action.');
        }

        const ticket = await this.supportRepository.findTicketById(input.ticketId);

        if (!ticket) {
            throw new NotFoundException('Support ticket not found.');
        }

        this.logger.log(`Admin ${user.id} updating ticket ${ticket.id} status to ${input.status}.`);

        return this.supportRepository.updateTicketStatus(input.ticketId, input.status);
    }
}