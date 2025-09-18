import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import { Logger, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { TripQueryService } from '@/trip-query/trip-query.service';
import { TripQueryInput, TripQueryListOutput, TripQueryOutput } from '@/trip-query/trip-query.schema';
import GraphQLJSON from 'graphql-type-json';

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
    getTripQueryByTripId(@Args('input') input: string): Promise<TripQueryOutput | null> {
        return this.service.getTripQuery(input);
    }

    @Query(() => TripQueryListOutput)
    @UseGuards(JwtAuthGuard)
    getAllTripQuery(@Context() context: { req: any }): Promise<TripQueryListOutput> {
        const { req } = context;
        return this.service.getAllTripsQuery(req.user);
    }
}
