import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import GraphQLJSON from 'graphql-type-json';
import { TicketService } from '@/ticket/ticket.service';
import { MailTicket, Ticket, TicketUrlResponse } from '@/ticket/ticket.schema';
import { CommonResponse } from '@/common/schemas/common.schema';
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';

@Resolver()
export class TicketResolver {
    constructor(private readonly ticketService: TicketService) {}

    @Mutation(() => GraphQLJSON)
    getAirTicket(@Args('input') input: Ticket): any {
        return this.ticketService.ticket(input);
    }
    @Query(() => GraphQLJSON)
    getTicketDetails(@Args('input') input: Ticket): any {
        return this.ticketService.ticketDetails(input);
    }
    @Mutation(() => CommonResponse)
    @UseGuards(JwtAuthGuard)
    sendTicket(@Args('input') input: MailTicket) {
        return this.ticketService.sendTicket(input);
    }
    @Query(() => TicketUrlResponse)
    // @UseGuards(JwtAuthGuard)
    async getTicketUrlByPnrId(@Args('input') input: Ticket): Promise<TicketUrlResponse> {
        return await this.ticketService.getTicketUrl(input);
    }
}
