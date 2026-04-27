import { Resolver, Query, Args } from '@nestjs/graphql';
import { GetStatementResponse, StatementResponse } from '@/statement/statement.schema';
import { StatementService } from '@/statement/statement.service';

@Resolver()
export class StatementResolver {
    constructor(private readonly statementService: StatementService) {}

    @Query(() => StatementResponse)
    createStatement(): StatementResponse {
        return { message: 'hello' };
    }

    @Query(() => GetStatementResponse)
    async getStatement(
        @Args('userId') userId: string,
        @Args('from', { nullable: true }) from?: number,
        @Args('to', { nullable: true }) to?: number
    ): Promise<GetStatementResponse> {
        return this.statementService.getStatement(userId, from, to);
    }
}
