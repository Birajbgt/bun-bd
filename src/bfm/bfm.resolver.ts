import { Resolver, Query, Args } from '@nestjs/graphql';
import { BmfService } from '@/bfm/bfm.service';
import { BfmRequestInput } from '@/bfm/bfm.schema';
import { GroupedItineraryResponseDto } from '@/bfm/dtos/sabre-bfm.dto';
// import { plainToInstance } from 'class-transformer';

@Resolver()
export class BfmResolver {
    constructor(private readonly sabreService: BmfService) {}

    @Query(() => GroupedItineraryResponseDto, { nullable: true })
    async searchFlights(
        @Args('input') input: BfmRequestInput
    ): Promise<GroupedItineraryResponseDto | null> {
        const result = await this.sabreService.searchFlights(input);
        if (!result) {
            return null;
        }
        return result;
    }
}
