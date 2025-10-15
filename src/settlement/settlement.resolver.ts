import { Args, Context, Mutation, Resolver } from '@nestjs/graphql';
import { UserTokenPayload } from '@/common/utils/token.util';
import {
    CreateSettlementTicketInput,
    SettlementTicketResponse,
    UpdateSettlementTicketStatusInput,
} from '@/settlement/settlement.schema';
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

    @Mutation(() => SettlementTicketResponse)
    async updateSettlementTicketStatus(
        @Args('input') input: UpdateSettlementTicketStatusInput,
        @Context() context: { req: { user: UserTokenPayload } }
    ): Promise<SettlementTicketResponse> {
        const ticket = await this.settlementService.updateTicketStatus(input, context.req.user);
        if (!ticket) return { success: false, message: 'Ticket not found or you do not have permission to update it.' };
        return { success: true, message: 'Settlement ticket status updated successfully.', data: ticket };
    }
}
