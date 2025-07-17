import { Args, Query, Resolver } from '@nestjs/graphql';
import GraphQLJSON from 'graphql-type-json';
import { CreatePnrInput } from '@/pnr/pnr.schema';
import { PnrService } from '@/pnr/pnr.service';

@Resolver()
export class PnrResolver {
    constructor(private readonly pnrService: PnrService) {}

    @Query(() => GraphQLJSON)
    getSabrePnrBody(@Args('input') input: CreatePnrInput): any {
        return this.pnrService.Pnr(input);
    }
}
