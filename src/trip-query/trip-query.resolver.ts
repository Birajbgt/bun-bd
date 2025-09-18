import { Args, Context, Int, Mutation, Query, Resolver } from '@nestjs/graphql';
import { Logger, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { TripQueryService } from '@/trip-query/trip-query.service';
import {
    TripQueryInput,
    TripQueryListQueryOutput,
    TripQueryOutput,
} from '@/trip-query/trip-query.schema';

@Resolver()
export class TripQueryResolver {
    private readonly logger = new Logger(TripQueryResolver.name);

    constructor(private readonly service: TripQueryService) {}

    @Mutation(() => TripQueryOutput)
    @UseGuards(JwtAuthGuard)
    createTripQuery(@Args('input') input: TripQueryInput, @Context() context: { req: any }): Promise<TripQueryOutput> {
        const { req } = context;
        const userId = req.user.id;
        const role = req.user.role;
        const user = { id: userId, role: role };
        return this.service.createTripQuery(input, user);
    }

    @Query(() => TripQueryOutput, { nullable: true })
    @UseGuards(JwtAuthGuard)
    async getTripQueryByTripId(@Args('input') input: string): Promise<TripQueryOutput | null> {
        const tripQuery = await this.service.getTripQuery(input);
        if (!tripQuery) {
            return { success: false, message: 'GroupQuery not found', tripQuery: null };
        }
        return { success: true, message: 'GroupQuery fetched successfully', tripQuery: tripQuery };
    }

    // @Query(() => TripQueryListQueryOutput)
    // @UseGuards(JwtAuthGuard)
    // async getAllTripQuery(@Context() context: { req: any }): Promise<TripQueryListQueryOutput> {
    //     const { req } = context;
    //     const tripQuery = await this.service.getAllTripsQuery(req.user);
    //
    //     if (!tripQuery ) {
    //         return {
    //             success: false,
    //             message: 'No trip queries found',
    //             items: null,
    //         };
    //     }
    //     return {
    //         success: true,
    //         message: 'Trip queries fetched successfully',
    //         items: tripQuery,
    //     };
    // }
    @Query(() => TripQueryListQueryOutput)
    @UseGuards(JwtAuthGuard)
    async getAllTripQuery(
        @Context() context: { req: any },
        // @Args('limit', { type: () => Int, nullable: true }) limit?: number,
        // @Args('offset', { type: () => Int, nullable: true }) offset?: number
    ): Promise<TripQueryListQueryOutput> {
        const { req } = context;

        const tripQuery = await this.service.getAllTripsQuery(req.user);

        if (!tripQuery) {
            return {
                success: false,
                message: 'No trip queries found',
                items: null,
            };
        }

        return {
            success: true,
            message: 'Trip queries fetched successfully',
            items: tripQuery,
        };
    }


}
