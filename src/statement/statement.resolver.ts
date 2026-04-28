import { Resolver, Query, Args, Mutation, Context } from '@nestjs/graphql';
import { GetStatementResponse, StatementResponse } from '@/statement/statement.schema';
import { StatementService } from '@/statement/statement.service';
import { UserRole } from '@/common/enum/user.enum';
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';

@Resolver()
export class StatementResolver {
    constructor(private readonly statementService: StatementService) {}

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
}
