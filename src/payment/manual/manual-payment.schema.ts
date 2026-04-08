import { Field, Float, InputType, ObjectType } from '@nestjs/graphql';
import { IsEnum, IsNotEmpty, IsNumber, IsOptional } from 'class-validator';
import { PaymentGateway, TransactionStatus, TransactionType } from '@/transaction/transaction.enums';
import { CommonResponse } from '@/common/schemas/common.schema';
import { TransactionEntity } from '@/transaction/transaction.entity';

@InputType()
export class InitiateManualPaymentInput {
    @Field(() => Float)
    @IsNumber()
    amount: number;

    @Field(() => String)
    @IsNotEmpty()
    currency: string;

    @Field(() => TransactionType)
    @IsNotEmpty()
    transactionType: TransactionType;

    @Field(() => String)
    @IsNotEmpty()
    contextId: string; // e.g., PNR locator

    @Field(() => String)
    @IsNotEmpty()
    screenshotURL: string;
}

@InputType()
export class ValidateManualPaymentInput {
    @Field(() => String)
    @IsNotEmpty()
    transactionId: string;

    @Field(() => TransactionStatus)
    @IsNotEmpty()
    transactionStatus: TransactionStatus;
}

@InputType()
export class TransactionFilterInput {
    @Field(() => TransactionStatus, { nullable: true })
    @IsOptional()
    @IsEnum(TransactionStatus)
    status?: TransactionStatus;

    @Field(() => PaymentGateway, { nullable: true })
    @IsOptional()
    @IsEnum(PaymentGateway)
    gateway?: PaymentGateway;

    @Field({ nullable: true })
    @IsOptional()
    contextId?: string;

    @Field({ nullable: true })
    @IsOptional()
    transactionType?: TransactionType;
}

@ObjectType()
export class TransactionResponse extends CommonResponse {
    @Field(() => [TransactionEntity], { nullable: true })
    transaction?: TransactionEntity[];

    @Field(() => Float, { nullable: true })
    total?: number;
}
