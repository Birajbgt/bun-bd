import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import {
    InitiateManualPaymentInput,
    TransactionFilterInput,
    TransactionResponse,
    ValidateManualPaymentInput,
} from '@/payment/manual/manual-payment.schema';
import { ManualPaymentService } from '@/payment/manual/manual-payment.service';
import { TransactionService } from '@/transaction/transaction.service';
import { CommonResponse } from '@/common/schemas/common.schema';

@Resolver()
export class ManualPaymentResolver {
    constructor(
        private readonly service: ManualPaymentService,
        private readonly transactionService: TransactionService
    ) { }

    @Mutation(() => CommonResponse)
    @UseGuards(JwtAuthGuard)
    async initiateManualPayment(@Args('input') input: InitiateManualPaymentInput, @Context() context: { req: any }) {
        const userId = context.req.user.id;
        const userRole = context.req.user.role;
        await this.service.initiatePayment(userId, input, userRole);
        return {
            success: true,
            message: 'Manual payment initiation created successfully  wait for Admin Approval.',
        };
    }

    @Mutation(() => CommonResponse)
    @UseGuards(JwtAuthGuard)
    async validateManualPayment(@Args('input') input: ValidateManualPaymentInput): Promise<CommonResponse> {
        return this.service.validatePayment(input);
    }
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
        @Args('filters', { type: () => TransactionFilterInput, nullable: true })
        filters?: TransactionFilterInput,
        @Context() context: { req: any }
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
