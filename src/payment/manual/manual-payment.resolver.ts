import { Args, Context, Mutation, Resolver } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { InitiateManualPaymentInput, ValidateManualPaymentInput } from '@/payment/manual/manual-payment.schema';
import { ManualPaymentService } from '@/payment/manual/manual-payment.service';
import { CommonResponse } from '@/common/schemas/common.schema';

@Resolver()
export class ManualPaymentResolver {
    constructor(private readonly service: ManualPaymentService) {}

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
}
