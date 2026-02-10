import { Args, Context, Mutation, Resolver } from '@nestjs/graphql';
import { WalletService } from '@/payment/wallet/wallet.service';
import { InitiateWalletPaymentInput, UpdateWalletBalanceInput } from '@/payment/wallet/wallet.schema';
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { InitiateConnectIpsPaymentResponse } from '@/payment/connect-ips/connect-ips.schema';
import { RequiredPermissions } from '@/permissions/permissions.decorator';
import { Permissions } from '@/permissions/permissions.constants';

@Resolver(() => InitiateConnectIpsPaymentResponse)
export class WalletResolver {
    constructor(private readonly service: WalletService) {}
    @Mutation(() => InitiateConnectIpsPaymentResponse)
    @UseGuards(JwtAuthGuard)
    @RequiredPermissions(Permissions.WALLET_CREATE)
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
    @Mutation(() => InitiateConnectIpsPaymentResponse)
    @UseGuards(JwtAuthGuard)
    @RequiredPermissions(Permissions.WALLET_MANAGE)
    async updateWalletBalance(@Args('input') input: UpdateWalletBalanceInput) {
        const { agencyId, amount, action } = input;

        const result = await this.service.processTopupByAdmin(agencyId, amount, action);
        return {
            success: true,
            message: 'Wallet  load initiation created successfully .',
            ...result,
        };
    }
}
