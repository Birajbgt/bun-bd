import { Column, Entity } from 'typeorm';
import { Field, ObjectType } from '@nestjs/graphql';
import { CommonEntity } from '@/common/entities/common.entity';
import { SupportTicketStatus, SupportTicketCategory, SettlementTicketCategory } from '@/common/enum/support.enum';
import { SupportChatMessageEntity } from '@/support/entities/support-chat-message.entity';
import { UserRole } from '@/common/enum/user.enum';
import { TicketOwner } from '@/support/support.schema';
import { AdminEntity } from '@/admin/admin.entity';
import { UserEntity } from '@/user/user.entity';
import { AgentEntity } from '@/agent/agent.entity';

@Entity('settlement_tickets')
@ObjectType()
export class SettlementEntity extends CommonEntity {
    @Field(() => String)
    @Column({ type: 'varchar', length: 255 })
    title: string;

    @Field(() => SupportTicketStatus)
    @Column({ type: 'enum', enum: SupportTicketStatus, default: SupportTicketStatus.OPEN })
    status: SupportTicketStatus;

    @Field(() => SettlementTicketCategory)
    @Column({ type: 'enum', enum: SettlementTicketCategory })
    category: SettlementTicketCategory;

    @Field(() => String)
    @Column('char', { name: 'pnr_id', length: 32 })
    pnrId: string;

    @Column({ name: 'user_id', type: 'char', length: 32, nullable: false })
    userId: string;

    @Field(() => UserRole)
    @Column({ name: 'user_type', type: 'enum', enum: UserRole })
    userType: UserRole;

    @Column({ name: 'assigned_admin_id', type: 'char', length: 32, nullable: true })
    assignedAdminId: string;

    @Field(() => [SupportChatMessageEntity])
    messages: SupportChatMessageEntity[];

    @Field(() => TicketOwner, { nullable: true })
    user: UserEntity | AgentEntity;

    @Field(() => AdminEntity, { nullable: true })
    assignedAdmin: AdminEntity;
}
