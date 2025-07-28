import { Args, Query, Resolver } from '@nestjs/graphql';
import { RevalidateDto, RevalidateFlightId } from '@/lfs/lfs.schema';
import { LfsService } from '@/lfs/lfs.service';
import GraphQLJSON from 'graphql-type-json';

@Resolver()
export class RevalidateResolver {
    constructor(private readonly revalidateService: LfsService) {}

    @Query(() => GraphQLJSON)
    getSabreRevalidateBody(@Args('input') input: RevalidateDto): any {
        return this.revalidateService.RevalidateFlights(input);
    }
    @Query(() => GraphQLJSON)
    getRevalidateBody(@Args('input') input: RevalidateFlightId): any {
        return this.revalidateService.RevalidateFlightId(input);
    }
}
