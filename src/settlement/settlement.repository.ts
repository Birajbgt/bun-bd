import { Injectable, Logger } from '@nestjs/common';
import { UserEntity } from '@/user/user.entity';
import { AgentEntity } from '@/agent/agent.entity';
import { UserRole } from '@/common/enum/user.enum';
import { SupportMessageSenderType, SupportTicketStatus } from '@/common/enum/support.enum';
import { DataSource, In, Repository } from 'typeorm';
import { SupportChatMessageEntity } from '@/support/entities/support-chat-message.entity';
import { SettlementEntity } from '@/settlement/settlement.entity';
import { CreateSettlementTicketInput, SettlementFilter } from '@/settlement/settlement.schema';
import { PnrEntity } from '@/pnr/pnr.entity';
import { PnrStatus } from '@/common/enum/pnr.enum';

@Injectable()
export class SettlementRepository {
    private readonly logger = new Logger(SettlementRepository.name);
    public readonly ticketRepository: Repository<SettlementEntity>;
    public readonly messageRepository: Repository<SupportChatMessageEntity>;
    public readonly pnrRepository: Repository<PnrEntity>;

    constructor(private dataSource: DataSource) {
        this.ticketRepository = this.dataSource.getRepository(SettlementEntity);
        this.messageRepository = this.dataSource.getRepository(SupportChatMessageEntity);
        this.pnrRepository = this.dataSource.getRepository(PnrEntity);
    }
    private buildTicketFilter(base: any, filter?: SettlementFilter) {
        const where: any = { ...base };

        if (filter?.status?.length) {
            where.status = In(filter.status);
        } else if (filter?.status) {
            where.status = filter.status;
        }

        if (filter?.category) {
            where.category = filter.category;
        }

        if (filter?.pnrId) {
            where.pnrId = filter.pnrId;
        }

        return where;
    }

    async createSettlementTicket(
        input: CreateSettlementTicketInput,
        user: UserEntity | AgentEntity,
        userType: UserRole
    ) {
        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();
        const pnr = await this.pnrRepository.findOne({ where: { pnrNumber: input.pnrId } });
        if (!pnr) {
            throw new Error('PNR not found');
        }
        if (pnr.status !== PnrStatus.BOOKED) {
            throw new Error('Settlement request can be made for booked PNR only');
        }
        const existingSettlement = await this.ticketRepository.findOne({
            where: { pnrId: input.pnrId },
        });

        if (existingSettlement) {
            this.logger.warn(
                `Duplicate settlement creation attempt for PNR: ${input.pnrId}, category: ${input.category}`
            );
            throw new Error(`A settlement ticket for category '${input.category}' already exists for this PNR.`);
        }
        try {
            const ticket = this.ticketRepository.create({
                title: input.title,
                category: input.category,
                pnrId: input.pnrId,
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
            this.logger.error(`Error creating settlement ticket: ${error.message}`, error.stack);
            throw error;
        } finally {
            await queryRunner.release();
        }
    }
    async findTicketById(id: string): Promise<SettlementEntity | null> {
        return this.ticketRepository.findOne({
            where: { id },
        });
    }
    async updateTicketStatus(ticketId: string, status: SupportTicketStatus): Promise<SettlementEntity | null> {
        await this.ticketRepository.update(ticketId, { status });
        return this.findTicketById(ticketId);
    }
    async findTicketsByUserId(userId: string, limit: number, offset: number, filter?: SettlementFilter) {
        const where = this.buildTicketFilter({ userId }, filter);

        return this.ticketRepository.findAndCount({
            where,
            order: { createdAt: 'DESC' },
            take: limit,
            skip: offset,
        });
    }
    async findTicketsById(id: string) {
        return this.ticketRepository.findOne({
            where: { id },
        });
    }

    async findTicketsByAssignedAdmin(adminId: string, limit: number, offset: number, filter?: SettlementFilter) {
        const where = this.buildTicketFilter({ assignedAdminId: adminId }, filter);

        return this.ticketRepository.findAndCount({
            where,
            order: { createdAt: 'DESC' },
            take: limit,
            skip: offset,
        });
    }

    async findTicketsAsSuperAdmin(limit: number, offset: number, filter?: SettlementFilter) {
        const where = this.buildTicketFilter({}, filter);

        return this.ticketRepository.findAndCount({
            where,
            order: { createdAt: 'DESC' },
            take: limit,
            skip: offset,
        });
    }
    async assignTicket(ticketId: string, assignedAdminId: string): Promise<SettlementEntity | null> {
        await this.ticketRepository.update(ticketId, { assignedAdminId, status: SupportTicketStatus.ASSIGNED });
        return this.findTicketById(ticketId);
    }
}
