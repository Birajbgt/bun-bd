import { Args, Query, Resolver } from '@nestjs/graphql';
import { RevalidateDto, RevalidateFlightId } from '@/lfs/lfs.schema';
import { LfsService } from '@/lfs/lfs.service';
import { GroupedItineraryResponseDto } from '@/bfm/dtos/bfm.dto';

@Resolver()
export class RevalidateResolver {
    constructor(private readonly revalidateService: LfsService) {}

    @Query(() => GroupedItineraryResponseDto)
    getSabreRevalidateBody(@Args('input') input: RevalidateDto): Promise<GroupedItineraryResponseDto | null> {
        return this.revalidateService.RevalidateFlights(input);
    }
    @Query(() => GroupedItineraryResponseDto)
    getRevalidateBody(@Args('input') input: RevalidateFlightId): Promise<GroupedItineraryResponseDto | null> {
        return this.revalidateService.RevalidateFlightId(input);
    }
}
