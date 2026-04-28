import { Resolver, Mutation, Args, Context } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { RefundService } from './refund.service';
import { ProcessRefundInput, RefundResponse } from './refund.schema';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { UserRole } from '@/common/enum/user.enum';

@Resolver()
export class RefundResolver {
    constructor(private readonly refundService: RefundService) {}

    @Mutation(() => RefundResponse)
    @UseGuards(JwtAuthGuard)
    async processRefund(
        @Context() context: { req: any },
        @Args('input') input: ProcessRefundInput
    ): Promise<RefundResponse> {
        if (context.req.user.role !== UserRole.ADMIN) {
            throw new Error('Only admins can process refunds');
        }

        return this.refundService.processRefund(input.transactionId, input.refundCharge ?? 0, input.note);
    }
}
