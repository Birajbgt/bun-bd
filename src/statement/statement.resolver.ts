import { Resolver, Query, Args, Mutation } from '@nestjs/graphql';
import { GetStatementResponse, StatementResponse } from '@/statement/statement.schema';
import { StatementService } from '@/statement/statement.service';

@Resolver()
export class StatementResolver {
    constructor(private readonly statementService: StatementService) {}

    // @Query(() => StatementResponse)
    // createStatement(): Promise<StatementResponse> {
    //     return { message: 'hello' };
    // }

    @Query(() => GetStatementResponse)
    async getStatement(
        @Args('userId') userId: string,
        @Args('from', { nullable: true }) from?: number,
        @Args('to', { nullable: true }) to?: number
    ): Promise<GetStatementResponse> {
        return this.statementService.getStatement(userId, from, to);
    }

    @Mutation(() => StatementResponse)
    async syncTransactionsToLedger(): Promise<StatementResponse> {
        const result = await this.statementService.syncTransactionsToLedger();

        return {
            message: `Ledger sync completed. Inserted ${result.length} records.`,
        };
    }
}
