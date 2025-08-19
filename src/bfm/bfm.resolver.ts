import { Resolver, Query, Args, Context, Mutation } from '@nestjs/graphql';
import { BmfService } from '@/bfm/bfm.service';
import { BfmRequestInput } from '@/bfm/bfm.schema';
import { BFMResponse } from '@/bfm/dtos/bfm.dto';
import { Logger } from '@nestjs/common';

@Resolver()
export class BfmResolver {
    private readonly logger = new Logger(BfmResolver.name);

    constructor(private readonly sabreService: BmfService) {}

    @Query(() => BFMResponse)
    async searchFlights(@Args('input') input: BfmRequestInput, @Context() context: any): Promise<BFMResponse> {
        try {
            const { req } = context;
            const agencyId = req.user?.id;
            return await this.sabreService.searchFlights(input, agencyId);
        } catch (error) {
            this.logger.error(`Error updating markups:`, error);
            throw error;
        }
    }
}
