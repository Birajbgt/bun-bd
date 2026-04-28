import { Field, Float, InputType, ObjectType } from '@nestjs/graphql';

@InputType()
export class ProcessRefundInput {
    @Field(() => String)
    transactionId: string;

    @Field(() => Float, { nullable: true, defaultValue: 0 })
    refundCharge?: number;

    @Field(() => String, { nullable: true })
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
