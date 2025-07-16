import { Args, Query, Resolver } from '@nestjs/graphql';
import { RevalidateDto } from '@/lowfaresearch/lfs.schema';
import { LfsService } from '@/lowfaresearch/lfs.service';
import GraphQLJSON from 'graphql-type-json';

@Resolver()
export class RevalidateResolver {
    constructor(private readonly revalidateService: LfsService) {}

    @Query(() => GraphQLJSON) // or a custom output type if you want
    getSabreRevalidateBody(@Args('input') input: RevalidateDto): any {
        return this.revalidateService.RevalidateFlights(input);
    }
}
