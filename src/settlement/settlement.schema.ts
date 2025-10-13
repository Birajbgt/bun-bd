import { Field, InputType, ObjectType } from '@nestjs/graphql';
import { IsEnum, IsNotEmpty, IsString } from 'class-validator';
import { SettlementTicketCategory, SupportMessageType } from '@/common/enum/support.enum';
import { CommonResponse } from '@/common/schemas/common.schema';
import { SettlementEntity } from '@/settlement/settlement.entity';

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

@ObjectType()
export class SettlementTicketResponse extends CommonResponse {
    @Field(() => SettlementEntity, { nullable: true })
    data?: SettlementEntity;
}
