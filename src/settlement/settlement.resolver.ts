import { Args, Context, Mutation, Resolver } from '@nestjs/graphql';
import { UserTokenPayload } from '@/common/utils/token.util';
import { CreateSettlementTicketInput, SettlementTicketResponse } from '@/settlement/settlement.schema';
import { SettlementService } from '@/settlement/settlement.service';

@Resolver()
export class SettlementResolver {
    constructor(private readonly settlementService: SettlementService) {}
    @Mutation(() => SettlementTicketResponse)
    async createSettlementTicket(
        @Args('input') input: CreateSettlementTicketInput,
        @Context() context: { req: { user: UserTokenPayload } }
    ): Promise<SettlementTicketResponse> {
        const ticket = await this.settlementService.createTicket(input, context.req.user);
        return { success: true, message: 'Support ticket created successfully.', data: ticket };
    }
}
