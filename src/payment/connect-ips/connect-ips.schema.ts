import { Field, Float, InputType, ObjectType } from '@nestjs/graphql';
import { IsNotEmpty, IsNumber } from 'class-validator';
import { CommonResponse } from '@/common/schemas/common.schema';
import { TransactionType } from '@/transaction/transaction.enums';

@InputType()
export class InitiateConnectIpsPaymentInput {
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
}

@InputType()
export class ValidateConnectIpsPaymentInput {
    @Field(() => String)
    @IsNotEmpty()
    transactionId: string; // This is the TXNID from ConnectIPS
}

@ObjectType()
class ConnectIpsTransactionPayload {
    @Field()
    MERCHANTID: string;

    @Field()
    APPID: string;

    @Field()
    APPNAME: string;

    @Field()
    TXNID: string;

    @Field()
    TXNDATE: string;

    @Field()
    TXNCRNCY: string;

    @Field()
    TXNAMT: string;

    @Field()
    REFERENCEID: string;

    @Field()
    REMARKS: string;

    @Field()
    PARTICULARS: string;

    @Field()
    TOKEN: string;
}

@ObjectType()
export class InitiateConnectIpsPaymentResponse extends CommonResponse {
    @Field(() => ConnectIpsTransactionPayload, { nullable: true })
    payload?: ConnectIpsTransactionPayload;

    @Field({ nullable: true })
    paymentUrl?: string;

    @Field(() => String)
    @IsNotEmpty()
    successUrl: string;

    @Field(() => String)
    @IsNotEmpty()
    failureUrl: string;
}

@ObjectType()
export class ValidateConnectIpsPaymentResponse extends CommonResponse {
    @Field({ nullable: true })
    status?: string;

    @Field({ nullable: true })
    detail?: string;
}
