import { Field, Float, InputType, ObjectType } from '@nestjs/graphql';

@InputType()
export class ReversalInput {
    @Field(() => String)
    ledgerEntryId: string; // id of the ledger entry to reverse

    @Field(() => String)
    note: string; // admin must provide a reason
}

@ObjectType()
export class ReversalResponse {
    @Field(() => String)
    message: string;

    @Field(() => String)
    originalEntryId: string;

    @Field(() => String)
    reversalEntryId: string;
}

@ObjectType()
export class LedgerEntryPreview {
    @Field(() => String)
    entryId: string;

    @Field(() => Float)
    amount: number;

    @Field(() => String)
    currency: string;

    @Field(() => String)
    type: string; // ADD | SUBTRACT

    @Field(() => String)
    transactionType: string;

    @Field(() => String)
    status: string;

    @Field(() => Boolean)
    isReversed: boolean;

    @Field(() => String, { nullable: true })
    reversalOfEntryId?: string | null;
}
