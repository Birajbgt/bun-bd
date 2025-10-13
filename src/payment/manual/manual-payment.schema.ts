import { Field, Float, InputType } from '@nestjs/graphql';
import { IsNotEmpty, IsNumber } from 'class-validator';
import { TransactionStatus, TransactionType } from '@/transaction/transaction.enums';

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
