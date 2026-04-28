import { Args, Context, Mutation, Query, Resolver, Subscription } from '@nestjs/graphql';
import { WalletService } from '@/payment/wallet/wallet.service';
import { Inject, UnauthorizedException, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { InitiateConnectIpsPaymentResponse } from '@/payment/connect-ips/connect-ips.schema';
import { RequiredPermissions } from '@/permissions/permissions.decorator';
import { Permissions } from '@/permissions/permissions.constants';
import { CommonResponse } from '@/common/schemas/common.schema';
import { UserRole } from '@/common/enum/user.enum';
import {
    BalanceCheckResponse,
    DeductWalletPaymentInput,
    InitiateWalletPaymentInput,
    UpdateWalletBalanceInput,
} from '@/payment/wallet/wallet.schema';
import { WALLET_BALANCE_UPDATED, WALLET_PUB_SUB } from './wallet.constants';
import { PubSubEngine } from 'graphql-subscriptions';

@Resolver(() => InitiateConnectIpsPaymentResponse)
export class WalletResolver {
    constructor(
        private readonly service: WalletService,
        @Inject(WALLET_PUB_SUB) private readonly pubSub: PubSubEngine
    ) {}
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
        const { agencyId, amount, action, currency } = input;

        const result = await this.service.processTopupByAdmin(agencyId, amount, action, currency);

        console.log('Publishing wallet balance update for agency:', agencyId, 'new balance:', result.walletBalance);

        await this.pubSub.publish(WALLET_BALANCE_UPDATED, {
            walletBalanceUpdated: {
                success: true,
                agencyId,
                walletBalance: result.walletBalance,
                message: 'Wallet balance updated successfully',
            },
        });
        return {
            success: true,
            message: 'Wallet  load initiation created successfully .',
            ...result,
        };
    }

    @Mutation(() => CommonResponse)
    @UseGuards(JwtAuthGuard)
    async payThroughWallet(@Args('input') input: DeductWalletPaymentInput, @Context() context: { req: any }) {
        const userId = context.req.user.id;
        const userRole = context.req.user.role;
        if (!userRole || userRole !== UserRole.AGENT) {
            throw new UnauthorizedException('Invalid user role');
        }

        const result = await this.service.deductWalletPayment(userId, input, userRole);

        await this.pubSub.publish(WALLET_BALANCE_UPDATED, {
            walletBalanceUpdated: {
                success: true,
                userId,
                walletBalance: result.walletBalance,
                message: 'Wallet balance updated successfully',
            },
        });

        return { ...result };
    }

    @Query(() => BalanceCheckResponse)
    @UseGuards(JwtAuthGuard)
    async getBalance(@Context() context: { req: any }) {
        const userId = context.req.user.id;
        const userRole = context.req.user.role;
        const allowedRoles = [UserRole.AGENT, UserRole.AGENCY];

        if (!userRole && !allowedRoles.includes(userRole)) {
            throw new UnauthorizedException('Invalid user role');
        }
        return await this.service.getBalance(userId, userRole);
    }

    @Subscription(() => BalanceCheckResponse, {
        filter: (payload, variables) => payload.walletBalanceUpdated.agencyId === variables.agencyId,
    })
    walletBalanceUpdated(@Args('agencyId') agencyId: string) {
        console.log('Subscription started for agencyId:', agencyId);
        return this.pubSub.asyncIterableIterator(WALLET_BALANCE_UPDATED);
    }
}
