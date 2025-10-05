import { Column, Entity } from 'typeorm';
import { Field, ObjectType } from '@nestjs/graphql';
import { CommonEntity } from '@/common/entities/common.entity';
import { SupportTicketStatus, SupportTicketCategory } from '@/common/enum/support.enum';
import { UserEntity } from '@/user/user.entity';
import { SupportChatMessageEntity } from '@/support/entities/support-chat-message.entity';

@Entity('support_tickets')
@ObjectType()
export class SupportTicketEntity extends CommonEntity {
    @Field(() => String)
    @Column({ type: 'varchar', length: 255 })
    title: string;

    @Field(() => SupportTicketStatus)
    @Column({ type: 'enum', enum: SupportTicketStatus, default: SupportTicketStatus.OPEN })
    status: SupportTicketStatus;

    @Field(() => SupportTicketCategory)
    @Column({ type: 'enum', enum: SupportTicketCategory })
    category: SupportTicketCategory;

    @Column({ name: 'user_id' })
    userId: string;

    @Field(() => UserEntity)
    user: UserEntity;

    @Field(() => [SupportChatMessageEntity])
    messages: SupportChatMessageEntity[];
}