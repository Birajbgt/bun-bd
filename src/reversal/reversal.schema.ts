import { Field, InputType, ObjectType } from '@nestjs/graphql';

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
