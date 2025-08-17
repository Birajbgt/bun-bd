import { Resolver, Query, Args, Context } from '@nestjs/graphql';
import { BmfService } from '@/bfm/bfm.service';
import { BfmRequestInput } from '@/bfm/bfm.schema';
import { BFMResponse } from '@/bfm/dtos/bfm.dto';
import { Logger } from '@nestjs/common';

@Resolver()
export class BfmResolver {
    private readonly logger = new Logger(BfmResolver.name);

    constructor(private readonly sabreService: BmfService) {}

    @Query(() => BFMResponse)
    async searchFlights(@Args('input') input: BfmRequestInput, @Context() context: { req: any }): Promise<BFMResponse> {
        try {
            const authHeader = context.req.headers['authorization'];
            if (!authHeader) {
                throw new Error('No token provided');
            }
            const token = authHeader.split(' ')[1];
            return await this.sabreService.searchFlights(input, token);
        } catch (error) {
            this.logger.error(`Error updating markups:`, error);
            throw error;
        }
    }
}
