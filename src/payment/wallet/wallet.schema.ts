import { Field, Float, InputType, ObjectType } from '@nestjs/graphql';
import { IsEnum, IsNotEmpty, IsNumber, IsPositive, IsString } from 'class-validator';
import { WalletAction } from '@/common/enum/wallet.enum';
import { CommonResponse } from '@/common/schemas/common.schema';

@InputType()
export class InitiateWalletPaymentInput {
    @Field(() => Float)
    @IsNumber()
    amount: number;

    @Field(() => String)
    @IsString()
    @IsNotEmpty()
    currency: string;
}

@InputType()
export class updateWalletBalanceInput {
    @Field(() => Float)
    @IsNumber()
    amount: number;

    @Field(() => String)
    @IsNotEmpty()
    currency: string;
}

@InputType()
export class DeductWalletPaymentInput {
    @Field()
    @IsString()
    @IsNotEmpty()
    pnrId: string;

    @Field()
    @IsNumber()
    @IsPositive()
    amount: number;

    @Field()
    @IsString()
    @IsNotEmpty()
    currency: string;
}
@InputType()
export class UpdateWalletBalanceInput {
    @Field()
    @IsString()
    @IsNotEmpty()
    agencyId: string;

    @Field()
    @IsNumber()
    @IsPositive()
    amount: number;

    @Field(() => WalletAction)
    @IsEnum(WalletAction)
    action: WalletAction;
}

@ObjectType()
export class BalanceCheckResponse extends CommonResponse {
    @Field()
    @IsString()
    agencyId?: string;

    @Field(() => Float, { nullable: true })
    walletBalance?: number;
}
