import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import {
    InitiateConnectIpsPaymentResponse,
    ValidateConnectIpsPaymentResponse,
} from '@/payment/connect-ips/connect-ips.schema';
import {
    InitiateManualPaymentInput,
    TransactionFilterInput,
    ValidateManualPaymentInput,
} from '@/payment/manual/manual-payment.schema';
import { ManualPaymentService } from '@/payment/manual/manual-payment.service';
import { TransactionEntity } from '@/transaction/transaction.entity';
import { PaymentGateway } from '@/transaction/transaction.enums';
import { AppService } from '@/app.service';
import { TransactionService } from '@/transaction/transaction.service';

@Resolver()
export class ManualPaymentResolver {
    constructor(
        private readonly service: ManualPaymentService,
        private readonly transactionService: TransactionService
    ) {}

    @Mutation(() => InitiateConnectIpsPaymentResponse)
    @UseGuards(JwtAuthGuard)
    async initiateManualPayment(@Args('input') input: InitiateManualPaymentInput, @Context() context: { req: any }) {
        const userId = context.req.user.id;
        const userRole = context.req.user.role;
        await this.service.initiatePayment(userId, input, userRole);
        return {
            success: true,
            message: 'ConnectIPS payment initiation payload created successfully.',
        };
    }

    @Mutation(() => ValidateConnectIpsPaymentResponse)
    @UseGuards(JwtAuthGuard)
    async validateManualPayment(
        @Args('input') input: ValidateManualPaymentInput
    ): Promise<ValidateConnectIpsPaymentResponse> {
        return this.service.validatePayment(input);
    }
    @Query(() => [TransactionEntity])
    @UseGuards(JwtAuthGuard)
    async manualTransactions(
        @Args('filters', { type: () => TransactionFilterInput, nullable: true })
        filters?: TransactionFilterInput
    ): Promise<TransactionEntity[]> {
        try {
            const effectiveFilters: Record<string, any> = {};
            if (filters) {
                for (const [key, value] of Object.entries(filters)) {
                    if (value !== null && value !== undefined) {
                        effectiveFilters[key] = value;
                    }
                }
            }
            return await this.transactionService.findAll(effectiveFilters);
        } catch (error) {
            throw Error('Failed to fetch manual transactions', error);
        }
    }
}
