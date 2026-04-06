import { Args, Context, Mutation, Resolver } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { ConnectIpsService } from '@/payment/connect-ips/connect-ips.service';
import {
    InitiateConnectIpsPaymentInput,
    InitiateConnectIpsPaymentResponse,
    ValidateConnectIpsPaymentInput,
    ValidateConnectIpsPaymentResponse,
} from '@/payment/connect-ips/connect-ips.schema';

@Resolver()
export class ConnectIpsResolver {
    constructor(private readonly service: ConnectIpsService) {}

    @Mutation(() => InitiateConnectIpsPaymentResponse)
    @UseGuards(JwtAuthGuard)
    async initiateConnectIpsPayment(
        @Args('input') input: InitiateConnectIpsPaymentInput,
        @Context() context: { req: any }
    ): Promise<InitiateConnectIpsPaymentResponse> {
        const userId = context.req.user.id;
        const userRole = context.req.user.role;
        const result = await this.service.initiatePayment(userId, input, userRole);
        return {
            success: true,
            message: 'ConnectIPS payment initiation payload created successfully.',
            ...result,
        };
    }

    @Mutation(() => ValidateConnectIpsPaymentResponse)
    @UseGuards(JwtAuthGuard)
    async validateConnectIpsPayment(
        @Args('input') input: ValidateConnectIpsPaymentInput,
        @Context() context: { req: any }
    ): Promise<ValidateConnectIpsPaymentResponse> {
        const userRole = context.req.user.role;
        return this.service.validatePayment(input, userRole);
    }
}
