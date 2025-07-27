import { Resolver, Query, Args } from '@nestjs/graphql';
import { BmfService } from '@/bfm/bfm.service';
import { BfmRequestInput } from '@/bfm/bfm.schema';
import { BFMResponse } from '@/bfm/dtos/bfm.dto';

@Resolver()
export class BfmResolver {
    constructor(private readonly sabreService: BmfService) {}

    @Query(() => BFMResponse)
    async searchFlights(@Args('input') input: BfmRequestInput): Promise<BFMResponse | null> {
        const result = await this.sabreService.searchFlights(input);
        if (!result) {
            return null;
        }
        return result;
    }
}
