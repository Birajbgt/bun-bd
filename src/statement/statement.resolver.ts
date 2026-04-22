import { Resolver, Query } from '@nestjs/graphql';
import { StatementResponse } from '@/statement/statement.schema';

@Resolver()
export class StatementResolver {
    @Query(() => StatementResponse)
    async createStatement(): Promise<StatementResponse> {
        return { message: 'hello' };
    }
}
