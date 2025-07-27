import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import GraphQLJSON from 'graphql-type-json';
import { CreatePnrInput } from '@/pnr/pnr.schema';
import { PnrService } from '@/pnr/pnr.service';
import { Ticket } from '@/ticket/ticket.schema';

@Resolver()
export class PnrResolver {
    constructor(private readonly pnrService: PnrService) {}

    @Query(() => GraphQLJSON)
    getSabrePnrBody(@Args('input') input: CreatePnrInput): any {
        return this.pnrService.Pnr(input);
    }
    @Query(() => GraphQLJSON)
    getPnrRetrievalBody(@Args('input') input: Ticket): any {
        return this.pnrService.PnrRetrieval(input);
    }
    @Mutation(() => String)
    deletePnr(@Args('input') input: Ticket): any {
        return this.pnrService.deletePnr(input);
    }
}
