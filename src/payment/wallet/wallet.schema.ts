import { Field, Float, InputType } from '@nestjs/graphql';
import { IsNotEmpty, IsNumber } from 'class-validator';

@InputType()
export class InitiateWalletPaymentInput {
    @Field(() => Float)
    @IsNumber()
    amount: number;

    @Field(() => String)
    @IsNotEmpty()
    currency: string;
}
