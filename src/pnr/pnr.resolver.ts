import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import GraphQLJSON from 'graphql-type-json';
import { CreatePnrInput } from '@/pnr/pnr.schema';
import { PnrService } from '@/pnr/pnr.service';
import { Ticket } from '@/ticket/ticket.schema';
import { Logger } from '@nestjs/common';

@Resolver()
export class PnrResolver {
    private readonly logger = new Logger(PnrResolver.name);

    constructor(private readonly pnrService: PnrService) {}

    @Mutation(() => GraphQLJSON)
    async getSabrePnrBody(@Args('input') input: CreatePnrInput): Promise<any> {
        try {
            return await this.pnrService.Pnr(input);
        } catch (error) {
            this.logger.error('Error in getSabrePnrBody:', error);
            throw error;
        }
    }
    @Query(() => GraphQLJSON)
    getPnrRetrievalBody(@Args('input') input: Ticket): any {
        return this.pnrService.PnrRetrieval(input);
    }
    @Mutation(() => String)
    deletePnr(@Args('input') input: Ticket): any {
        return this.pnrService.deletePnr(input);
    }
    @Query(() => GraphQLJSON)
    getPNRDetailsByPnrId(@Args('input') input: Ticket): any {
        return this.pnrService.PnrDetails(input);
    }
    @Query(() => GraphQLJSON)
    getPNRDetails(): any {
        return this.pnrService.AllPnr();
    }
}
