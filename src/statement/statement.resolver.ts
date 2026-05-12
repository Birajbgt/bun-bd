import { Resolver, Query, Args, Mutation, Context, Subscription } from '@nestjs/graphql';
import { GetStatementResponse, StatementResponse, TransactionItem } from '@/statement/statement.schema';
import { StatementService } from '@/statement/statement.service';
import { UserRole } from '@/common/enum/user.enum';
import { Inject, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { PubSub } from 'graphql-subscriptions';
import { STATEMENT_PUB_SUB } from './statement.constant';

const STATEMENT_UPDATED = 'statementUpdated';

@Resolver()
export class StatementResolver {
    constructor(
        private readonly statementService: StatementService,
        @Inject(STATEMENT_PUB_SUB) private readonly pubSub: PubSub
    ) {}

    // @Query(() => StatementResponse)
    // createStatement(): Promise<StatementResponse> {
    //     return { message: 'hello' };
    // }

    @Query(() => GetStatementResponse)
    @UseGuards(JwtAuthGuard)
    async getStatement(
        @Context() context: { req: any },
        @Args('userId', { nullable: true }) userId: string,
        @Args('from', { nullable: true }) from?: number,
        @Args('to', { nullable: true }) to?: number
    ): Promise<GetStatementResponse> {
        const { req } = context;
        const role = req.user.role;
        const requestingUserId: string = req.user.id;

        if (role === UserRole.ADMIN) {
            // if (!userId) {
            //     throw new Error('Admin must provide a userId');
            // }
            return this.statementService.getStatement(userId, from, to);
        }

        if (role === UserRole.AGENCY) {
            return this.statementService.getAgencyStatement(requestingUserId, from, to);
        }

        return this.statementService.getStatement(requestingUserId, from, to);
    }

    @Mutation(() => StatementResponse)
    async syncTransactionsToLedger(): Promise<StatementResponse> {
        const result = await this.statementService.syncTransactionsToLedger();

        return {
            message: `Ledger sync completed. Inserted ${result.length} records.`,
        };
    }

    @Subscription(() => TransactionItem, {
        filter: (payload, variables) => payload.statementUpdated.userId === variables.userId,
    })
    statementUpdated(@Args('userId') userId: string) {
        return this.pubSub.asyncIterableIterator(STATEMENT_UPDATED);
    }
}
