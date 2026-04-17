import { Field, Int, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class PendingTransactionCountsResponse {
    @Field(() => Boolean)
    success: boolean;

    @Field(() => String)
    message: string;

    @Field(() => Int)
    manual: number;

    @Field(() => Int)
    wallet: number;

    @Field(() => Int)
    esewa: number;

    @Field(() => Int)
    connectIps: number;

    @Field(() => Date, { nullable: true })
    manualLatestAt: Date | null;

    @Field(() => Date, { nullable: true })
    walletLatestAt: Date | null;

    @Field(() => Date, { nullable: true })
    esewaLatestAt: Date | null;

    @Field(() => Date, { nullable: true })
    connectIpsLatestAt: Date | null;
}
