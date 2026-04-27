import { ObjectType, Field } from '@nestjs/graphql';
import { TransactionType } from '@/transaction/transaction.enums';

@ObjectType()
export class StatementResponse {
    @Field()
    message: string;
}

@ObjectType()
export class TransactionItem {
    @Field()
    id: string;

    @Field()
    amount: number;

    @Field()
    type: string;

    @Field()
    balance: number;

    @Field(() => TransactionType, { nullable: true })
    transactionType?: TransactionType;

    @Field()
    createdAt: number;
}

@ObjectType()
export class GetStatementResponse {
    @Field()
    openingBalance: number;

    @Field()
    closingBalance: number;

    @Field(() => [TransactionItem])
    transactions: TransactionItem[];
}