import { Column, Entity } from 'typeorm';
import { Field, ObjectType } from '@nestjs/graphql';
import { CommonEntity } from '@/common/entities/common.entity';
import { SupportMessageSenderType, SupportMessageType } from '@/common/enum/support.enum';
import { UserEntity } from '@/user/user.entity';
import { AdminEntity } from '@/admin/admin.entity';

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

    @Field(() => UserEntity, { nullable: true })
    userSender?: UserEntity;

    @Field(() => AdminEntity, { nullable: true })
    adminSender?: AdminEntity;
}
