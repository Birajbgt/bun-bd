import { Field, InputType, ObjectType, createUnionType, ID } from '@nestjs/graphql';
import { IsEnum, IsNotEmpty, IsString, Length } from 'class-validator';
import { CommonResponse, PaginationResponse } from '@/common/schemas/common.schema';
import { SupportTicketCategory, SupportMessageType, SupportTicketStatus, ChatType } from '@/common/enum/support.enum';
import { SupportTicketEntity } from '@/support/entities/support-ticket.entity';
import { SupportChatMessageEntity } from '@/support/entities/support-chat-message.entity';
import { UserEntity } from '@/user/user.entity';
import { AgentEntity } from '@/agent/agent.entity';

export const TicketOwner = createUnionType({
    name: 'TicketOwner',
    types: () => [UserEntity, AgentEntity] as const,
    resolveType(value) {
        if ('agencyId' in value) {
            return AgentEntity;
        }
        if ('firstName' in value) {
            return UserEntity;
        }
        return undefined;
    },
});

@InputType()
export class CreateSupportTicketInput {
    @Field()
    @IsNotEmpty()
    @IsString()
    title: string;

    @Field(() => SupportTicketCategory)
    @IsNotEmpty()
    @IsEnum(SupportTicketCategory)
    category: SupportTicketCategory;

    @Field()
    @IsNotEmpty()
    @IsString()
    initialMessage: string;

    @Field(() => SupportMessageType, { defaultValue: SupportMessageType.TEXT })
    @IsEnum(SupportMessageType)
    initialMessageType: SupportMessageType;
}

@InputType()
export class SendChatMessageInput {
    @Field(() => ID)
    @IsNotEmpty()
    @IsString()
    @Length(32, 32)
    ticketId: string;

    @Field()
    @IsNotEmpty()
    @IsString()
    content: string;

    @Field(() => SupportMessageType, { defaultValue: SupportMessageType.TEXT })
    @IsEnum(SupportMessageType)
    type: SupportMessageType;

    @Field(() => ChatType, { defaultValue: ChatType.SUPPORT })
    @IsEnum(ChatType)
    chatType?: ChatType;
}

@InputType()
export class UpdateSupportTicketStatusInput {
    @Field(() => ID)
    @IsNotEmpty()
    @IsString()
    @Length(32, 32)
    ticketId: string;

    @Field(() => SupportTicketStatus)
    @IsNotEmpty()
    @IsEnum(SupportTicketStatus)
    status: SupportTicketStatus;
}

@InputType()
export class AssignTicketInput {
    @Field(() => ID)
    @IsNotEmpty()
    @IsString()
    @Length(32, 32)
    ticketId: string;

    @Field(() => ID)
    @IsNotEmpty()
    @IsString()
    @Length(32, 32)
    assignedAdminId: string;
}

@ObjectType()
export class SupportTicketResponse extends CommonResponse {
    @Field(() => SupportTicketEntity, { nullable: true })
    data?: SupportTicketEntity;
}

@ObjectType()
export class PaginatedSupportTicketResponse extends PaginationResponse {
    @Field(() => [SupportTicketEntity], { nullable: true })
    data?: SupportTicketEntity[];
}

@ObjectType()
export class SupportChatMessageResponse extends CommonResponse {
    @Field(() => SupportChatMessageEntity, { nullable: true })
    data?: SupportChatMessageEntity;
}
