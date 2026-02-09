import { Args, Context, Mutation, Resolver } from '@nestjs/graphql';
import { WalletService } from '@/payment/wallet/wallet.service';
import { InitiateWalletPaymentInput } from '@/payment/wallet/wallet.schema';
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { InitiateConnectIpsPaymentResponse } from '@/payment/connect-ips/connect-ips.schema';

@Resolver(() => InitiateConnectIpsPaymentResponse)
export class WalletResolver {
    constructor(private readonly service: WalletService) {}
    @Mutation()
    @UseGuards(JwtAuthGuard)
    async initiateWalletTopUp(@Args('input') input: InitiateWalletPaymentInput, @Context() context: { req: any }) {
        const userId = context.req.user.id;
        const userRole = context.req.user.role;
        const result = await this.service.initiatePayment(userId, input, userRole);
        return {
            success: true,
            message: 'Wallet  load initiation created successfully .',
            ...result,
        };
    }
}
