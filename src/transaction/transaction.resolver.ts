import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { TransactionFilterInput, TransactionResponse } from '@/payment/manual/manual-payment.schema';
import { UseGuards } from '@nestjs/common';
import { Args, Context, Query, Resolver } from '@nestjs/graphql';
import { TransactionService } from './transaction.service';

@Resolver()
export class TransactionResolver {
    constructor(private readonly transactionService: TransactionService) { }

    @Query(() => TransactionResponse)
    @UseGuards(JwtAuthGuard)
    async getAllTransactions(
        @Args('filters', { type: () => TransactionFilterInput, nullable: true })
        filters?: TransactionFilterInput
    ): Promise<TransactionResponse> {
        try {
            const effectiveFilters: Record<string, any> = {};
            if (filters) {
                for (const [key, value] of Object.entries(filters)) {
                    if (value !== null && value !== undefined) {
                        effectiveFilters[key] = value;
                    }
                }
            }
            const transactions = await this.transactionService.findAll(effectiveFilters);

            return {
                success: true,
                message: 'Transactions fetched successfully',
                transaction: transactions,
                total: transactions.length,
            };
        } catch (error) {
            throw Error('Failed to fetch manual transactions', error);
        }
    }

    @Query(() => TransactionResponse)
    @UseGuards(JwtAuthGuard)
    async getAllTransactionsByUser(
        @Context() context: { req: any },
        @Args('filters', { type: () => TransactionFilterInput, nullable: true })
        filters?: TransactionFilterInput
    ): Promise<TransactionResponse> {
        try {
            const userId = context.req.user.id;
            const userRole = context.req.user.role;
            const effectiveFilters: Record<string, any> = {};
            if (filters) {
                for (const [key, value] of Object.entries(filters)) {
                    if (value !== null && value !== undefined) {
                        effectiveFilters[key] = value;
                    }
                }
            }
            const transactions = await this.transactionService.findByUser(effectiveFilters, userId, userRole);

            return {
                success: true,
                message: 'Transactions fetched successfully',
                transaction: transactions,
                total: transactions.length,
            };
        } catch (error) {
            throw Error('Failed to fetch transactions', error);
        }
    }
}
