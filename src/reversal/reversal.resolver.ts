import { Resolver, Mutation, Args, Context } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { ReversalService } from './reversal.service';
import { ReversalInput, ReversalResponse } from './reversal.schema';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { UserRole } from '@/common/enum/user.enum';

@Resolver()
export class ReversalResolver {
    constructor(private readonly reversalService: ReversalService) {}

    @Mutation(() => ReversalResponse)
    @UseGuards(JwtAuthGuard)
    async reverseLedgerEntry(
        @Context() context: { req: any },
        @Args('input') input: ReversalInput
    ): Promise<ReversalResponse> {
        if (context.req.user.role !== UserRole.ADMIN) {
            throw new Error('Only admins can reverse ledger entries');
        }

        return this.reversalService.reverseEntry(input.ledgerEntryId, input.note);
    }
}
