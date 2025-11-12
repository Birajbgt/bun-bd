import { Field, ID, InputType, ObjectType } from '@nestjs/graphql';
import { IsEnum, IsNotEmpty, IsOptional, IsString, Length } from 'class-validator';
import { SettlementTicketCategory, SupportMessageType, SupportTicketStatus } from '@/common/enum/support.enum';
import { CommonResponse, PaginationResponse } from '@/common/schemas/common.schema';
import { SettlementEntity } from '@/settlement/settlement.entity';
import { SupportTicketEntity } from '@/support/entities/support-ticket.entity';
import { PnrStatus } from '@/common/enum/pnr.enum';

@InputType()
export class CreateSettlementTicketInput {
    @Field()
    @IsNotEmpty()
    @IsString()
    title: string;

    @Field(() => SettlementTicketCategory)
    @IsNotEmpty()
    @IsEnum(SettlementTicketCategory)
    category: SettlementTicketCategory;

    @Field(() => String)
    @IsNotEmpty()
    @IsString()
    pnrId: string;

    @Field()
    @IsNotEmpty()
    @IsString()
    initialMessage: string;

    @Field(() => SupportMessageType, { defaultValue: SupportMessageType.TEXT })
    @IsEnum(SupportMessageType)
    initialMessageType: SupportMessageType;
}
@InputType()
export class UpdateSettlementTicketStatusInput {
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

@ObjectType()
export class SettlementTicketResponse extends CommonResponse {
    @Field(() => SettlementEntity, { nullable: true })
    data?: SettlementEntity;
}
@ObjectType()
export class PaginatedSettlementTicketResponse extends PaginationResponse {
    @Field(() => [SettlementEntity], { nullable: true })
    data?: SettlementEntity[];
}
@InputType()
export class SettlementFilter {
    @Field(() => [SupportTicketStatus], { nullable: true })
    @IsEnum(SupportTicketStatus, { each: true })
    @IsOptional()
    status?: SupportTicketStatus[];

    @Field(() => SettlementTicketCategory, { nullable: true })
    @IsEnum(SettlementTicketCategory)
    @IsOptional()
    category?: SettlementTicketCategory;

    @Field(() => String, { nullable: true })
    @IsString()
    @IsOptional()
    pnrId?: string;
}
