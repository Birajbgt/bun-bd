import { Args, Context, Int, Mutation, Query, Resolver } from '@nestjs/graphql';
import { Logger, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { TripService } from '@/trip/trip.service';
import { UserRole } from '@/common/enum/user.enum';
import { TripInput, TripListQueryOutput, TripOutput, UpdateTripInput } from '@/trip/trip.schema';
import { CommonResponse, PaginationRequest } from '@/common/schemas/common.schema';

@Resolver()
export class TripResolver {
    private readonly logger = new Logger(TripResolver.name);

    constructor(private readonly service: TripService) {}

    @Mutation(() => TripOutput)
    @UseGuards(JwtAuthGuard)
    createTripQuery(@Args('input') input: TripInput, @Context() context: { req: any }): Promise<TripOutput> {
        const { req } = context;
        const role = req.user.role;
        if (role !== UserRole.ADMIN) {
            throw new Error('Only admins can create trips');
        }

        return this.service.createTrip(input);
    }

    @Query(() => TripListQueryOutput)
    async getAllTrips(@Args('pagination') pagination: PaginationRequest) {
        return await this.service.getAllTrips(pagination.limit, pagination.offset);
    }

    @Query(() => TripOutput)
    async getTripById(@Args('id') id: string) {
        return await this.service.getTripById(id);
    }

    @Mutation(() => CommonResponse)
    @UseGuards(JwtAuthGuard)
    async deleteTrip(@Args('id') id: string,@Context() context: { req: any }) {
        const { req } = context;
        const role = req.user.role;
        if (role !== UserRole.ADMIN) {
            throw new Error('Only admins can create trips');
        }
        return await this.service.deleteTrip(id);
    }

    @Mutation(() => TripOutput)
    @UseGuards(JwtAuthGuard)
    updateTripQuery(@Args('input') input: UpdateTripInput, @Context() context: { req: any }): Promise<TripOutput> {
        const { req } = context;
        const role = req.user.role;
        if (role !== UserRole.ADMIN) {
            throw new Error('Only admins can create trips');
        }

        return this.service.updateTrip(input);
    }
}
