import { Field, Float, InputType, ObjectType } from '@nestjs/graphql';
import { IsNumber, IsOptional, IsString, Min } from 'class-validator';

@InputType()
export class ProcessRefundInput {
    @Field(() => String)
    @IsString()
    transactionId: string;

    @Field(() => Float, { nullable: true, defaultValue: 0 })
    @IsNumber()
    @IsOptional()
    @Min(0)
    refundCharge?: number;

    @Field(() => String, { nullable: true })
    @IsString()
    @IsOptional()
    note?: string;
}

@ObjectType()
export class RefundResponse {
    @Field(() => String)
    message: string;

    @Field(() => Float)
    originalAmount: number;

    @Field(() => Float)
    refundCharge: number;

    @Field(() => Float)
    refundedAmount: number;
}

@ObjectType()
export class TransactionPreview {
    @Field(() => String)
    txnID: string;

    @Field(() => Float)
    amount: number;

    @Field(() => String)
    status: string;

    @Field(() => Boolean)
    isRefunded: boolean;

    @Field(() => String)
    gateway: string;

    @Field(() => String)
    transactionType: string;
}
