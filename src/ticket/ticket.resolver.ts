import { Args, Mutation, Resolver } from '@nestjs/graphql';
import GraphQLJSON from 'graphql-type-json';
import { TicketService } from '@/ticket/ticket.service';
import { Ticket } from '@/ticket/ticket.schema';

@Resolver()
export class TicketResolver {
    constructor(private readonly ticketService: TicketService) {}

    @Mutation(() => GraphQLJSON)
    getAirTicket(@Args('input') input: Ticket): any {
        return this.ticketService.Ticket(input);
    }
}
