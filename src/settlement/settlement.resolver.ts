import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import { UserTokenPayload } from '@/common/utils/token.util';
import {
    CreateSettlementTicketInput,
    PaginatedSettlementTicketResponse,
    SettlementTicketResponse,
    UpdateSettlementTicketStatusInput,
} from '@/settlement/settlement.schema';
import { SettlementService } from '@/settlement/settlement.service';
import { PaginatedSupportTicketResponse } from '@/support/support.schema';
import { PaginationRequest } from '@/common/schemas/common.schema';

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
    @Query(() => PaginatedSettlementTicketResponse)
    async listMySupportTickets(
        @Context() context: { req: { user: UserTokenPayload } },
        @Args('pagination') pagination: PaginationRequest
    ): Promise<PaginatedSettlementTicketResponse> {
        const [data, total] = await this.settlementService.listMyTickets(
            context.req.user,
            pagination.limit,
            pagination.offset
        );
        return { success: true, message: 'Support tickets fetched successfully.', data, total };
    }
}
