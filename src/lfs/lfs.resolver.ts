import { Args, Context, Query, Resolver } from '@nestjs/graphql';
import { RevalidateDto, RevalidateFlightId } from '@/lfs/lfs.schema';
import { LfsService } from '@/lfs/lfs.service';
import { GroupedItineraryResponseDto } from '@/bfm/dtos/bfm.dto';
import { Logger } from '@nestjs/common';

@Resolver()
export class RevalidateResolver {
    private readonly logger = new Logger(RevalidateResolver.name);

    constructor(private readonly revalidateService: LfsService) {}

    @Query(() => GroupedItineraryResponseDto)
    getSabreRevalidateBody(
        @Args('input') input: RevalidateDto,
        @Context() context: { req: any }
    ): Promise<GroupedItineraryResponseDto | null> {
        try {
            const authHeader = context.req.headers['authorization'];
            if (!authHeader) {
                throw new Error('No token provided');
            }
            const token = authHeader.split(' ')[1];

            return this.revalidateService.RevalidateFlights(input, token);
        } catch (error) {
            this.logger.error('Error in getSabreRevalidateBody:', error);
            throw error;
        }
    }
    @Query(() => GroupedItineraryResponseDto)
    getRevalidateBody(
        @Args('input') input: RevalidateFlightId,
        @Context() context: { req: any }
    ): Promise<GroupedItineraryResponseDto | null> {
        try {
            const authHeader = context.req.headers['authorization'];
            if (!authHeader) {
                throw new Error('No token provided');
            }
            const token = authHeader.split(' ')[1];

            return this.revalidateService.RevalidateFlightId(input, token);
        } catch (error) {
            this.logger.error('Error in getRevalidateBody:', error);
            throw error;
        }
    }
}
