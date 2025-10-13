import { Args, Context, Mutation, Resolver } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import {
    InitiateConnectIpsPaymentResponse,
    ValidateConnectIpsPaymentResponse,
} from '@/payment/connect-ips/connect-ips.schema';
import { InitiateManualPaymentInput, ValidateManualPaymentInput } from '@/payment/manual/manual-payment.schema';
import { ManualPaymentService } from '@/payment/manual/manual-payment.service';

@Resolver()
export class ManualPaymentResolver {
    constructor(private readonly service: ManualPaymentService) {}

    @Mutation(() => InitiateConnectIpsPaymentResponse)
    @UseGuards(JwtAuthGuard)
    async initiateConnectIpsPayment(
        @Args('input') input: InitiateManualPaymentInput,
        @Context() context: { req: any }
    ) {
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
    async validateConnectIpsPayment(
        @Args('input') input: ValidateManualPaymentInput
    ): Promise<ValidateConnectIpsPaymentResponse> {
        return this.service.validatePayment(input);
    }
}
