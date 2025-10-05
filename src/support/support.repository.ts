import { Injectable, Logger } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { SupportTicketEntity } from '@/support/entities/support-ticket.entity';
import { SupportChatMessageEntity } from '@/support/entities/support-chat-message.entity';
import { UserEntity } from '@/user/user.entity';
import { SupportMessageSenderType, SupportTicketStatus } from '@/common/enum/support.enum';
import { CreateSupportTicketInput, SendChatMessageInput } from '@/support/support.schema';
import { UserRole } from '@/common/enum/user.enum';
import { AgentEntity } from '@/agent/agent.entity';

@Injectable()
export class SupportRepository {
    private readonly logger = new Logger(SupportRepository.name);
    public readonly ticketRepository: Repository<SupportTicketEntity>;
    public readonly messageRepository: Repository<SupportChatMessageEntity>;

    constructor(private dataSource: DataSource) {
        this.ticketRepository = this.dataSource.getRepository(SupportTicketEntity);
        this.messageRepository = this.dataSource.getRepository(SupportChatMessageEntity);
    }

    async createSupportTicket(
        input: CreateSupportTicketInput,
        user: UserEntity | AgentEntity,
        userType: UserRole,
    ): Promise<SupportTicketEntity> {
        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();

        try {
            const ticket = this.ticketRepository.create({
                title: input.title,
                category: input.category,
                userId: user.id,
                userType: userType,
            });
            const savedTicket = await queryRunner.manager.save(ticket);

            const message = this.messageRepository.create({
                senderType: SupportMessageSenderType.USER,
                senderId: user.id,
                ticketId: savedTicket.id,
                content: input.initialMessage,
                type: input.initialMessageType,
            });

            await queryRunner.manager.save(message);
            await queryRunner.commitTransaction();

            return savedTicket;
        } catch (error) {
            await queryRunner.rollbackTransaction();
            this.logger.error(`Error creating support ticket: ${error.message}`, error.stack);
            throw error;
        } finally {
            await queryRunner.release();
        }
    }

    async createChatMessage(
        input: SendChatMessageInput,
        senderId: string,
        senderType: SupportMessageSenderType,
        senderRole?: UserRole,
    ): Promise<SupportChatMessageEntity> {
        try {
            const message = this.messageRepository.create({
                ticketId: input.ticketId,
                content: input.content,
                type: input.type,
                senderId: senderId,
                senderType: senderType,
                senderRole: senderRole,
            });
            return await this.messageRepository.save(message);
        } catch (error) {
            this.logger.error(`Error creating chat message: ${error.message}`, error.stack);
            throw error;
        }
    }

    async findTicketById(id: string): Promise<SupportTicketEntity | null> {
        return this.ticketRepository.findOne({
            where: { id },
        });
    }

    async findTicketsByUserId(userId: string, limit: number, offset: number) {
        return this.ticketRepository.findAndCount({
            where: { userId },
            order: { createdAt: 'DESC' },
            take: limit,
            skip: offset,
        });
    }

    async findTicketsByAssignedAdmin(adminId: string, limit: number, offset: number) {
        return this.ticketRepository.findAndCount({
            where: { assignedAdminId: adminId },
            order: { createdAt: 'DESC' },
            take: limit,
            skip: offset,
        });
    }

    async findTicketsAsSuperAdmin(limit: number, offset: number) {
        return this.ticketRepository.findAndCount({
            order: { createdAt: 'DESC' },
            take: limit,
            skip: offset,
        });
    }

    async updateTicketStatus(
        ticketId: string,
        status: SupportTicketStatus,
    ): Promise<SupportTicketEntity | null> {
        await this.ticketRepository.update(ticketId, { status });
        return this.findTicketById(ticketId);
    }

    async assignTicket(ticketId: string, assignedAdminId: string): Promise<SupportTicketEntity | null> {
        await this.ticketRepository.update(ticketId, { assignedAdminId, status: SupportTicketStatus.ASSIGNED });
        return this.findTicketById(ticketId);
    }
}