import { Field, InputType, ObjectType } from '@nestjs/graphql';
import { IsEnum, IsNotEmpty, IsString, IsUUID } from 'class-validator';
import { CommonResponse, PaginationResponse } from '@/common/schemas/common.schema';
import { SupportTicketCategory, SupportMessageType, SupportTicketStatus } from '@/common/enum/support.enum';
import { SupportTicketEntity } from '@/support/entities/support-ticket.entity';
import { SupportChatMessageEntity } from '@/support/entities/support-chat-message.entity';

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
    @Field()
    @IsNotEmpty()
    @IsUUID()
    ticketId: string;

    @Field()
    @IsNotEmpty()
    @IsString()
    content: string;

    @Field(() => SupportMessageType, { defaultValue: SupportMessageType.TEXT })
    @IsEnum(SupportMessageType)
    type: SupportMessageType;
}

@InputType()
export class UpdateSupportTicketStatusInput {
    @Field()
    @IsNotEmpty()
    @IsUUID()
    ticketId: string;

    @Field(() => SupportTicketStatus)
    @IsNotEmpty()
    @IsEnum(SupportTicketStatus)
    status: SupportTicketStatus;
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