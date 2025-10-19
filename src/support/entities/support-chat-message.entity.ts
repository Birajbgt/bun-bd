import { Column, Entity } from 'typeorm';
import { Field, ObjectType } from '@nestjs/graphql';
import { CommonEntity } from '@/common/entities/common.entity';
import { SupportMessageSenderType, SupportMessageType } from '@/common/enum/support.enum';
import { AdminEntity } from '@/admin/admin.entity';
import { TicketOwner } from '@/support/support.schema';
import { UserEntity } from '@/user/user.entity';
import { AgentEntity } from '@/agent/agent.entity';
import { UserRole } from '@/common/enum/user.enum';

@Entity('support_chat_messages')
@ObjectType()
export class SupportChatMessageEntity extends CommonEntity {
    @Field(() => String)
    @Column({ type: 'text' })
    content: string;

    @Field(() => SupportMessageType)
    @Column({ type: 'enum', enum: SupportMessageType, default: SupportMessageType.TEXT })
    type: SupportMessageType;

    @Field(() => SupportMessageSenderType)
    @Column({ type: 'enum', enum: SupportMessageSenderType })
    senderType: SupportMessageSenderType;

    @Column({ name: 'sender_id' })
    senderId: string;

    @Column({ name: 'ticket_id' })
    ticketId: string;

    @Field(() => UserRole, { nullable: true })
    @Column({ name: 'sender_role', type: 'enum', enum: UserRole, nullable: true })
    senderRole?: UserRole;

    @Field(() => TicketOwner, { nullable: true })
    userSender?: UserEntity | AgentEntity;

    @Field(() => AdminEntity, { nullable: true })
    adminSender?: AdminEntity;
}
