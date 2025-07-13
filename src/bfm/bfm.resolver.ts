import { Resolver, Query, Args } from '@nestjs/graphql';
import { BmfService } from '@/bfm/bfm.service';
import { BfmRequestInput } from '@/bfm/bfm.schema';

@Resolver()
export class BfmResolver {
    constructor(private readonly sabreService: BmfService) {}

    @Query(() => String)
    async searchFlights(
        @Args('input') input: BfmRequestInput
    ): Promise<string> {
        const result = await this.sabreService.searchFlights(input);
        return JSON.stringify(result);
    }
}
