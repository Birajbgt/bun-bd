import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import { Logger, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { TripService } from '@/trip/trip.service';
import { UserRole } from '@/common/enum/user.enum';
import {
    BookTripRequest,
    GetAllBookedTripResponse,
    TripBookingOutput,
    TripInput,
    TripListQueryOutput,
    TripOutput,
    UpdateTripInput,
} from '@/trip/trip.schema';
import { CommonResponse, PaginationRequest } from '@/common/schemas/common.schema';

@Resolver()
export class TripResolver {
    private readonly logger = new Logger(TripResolver.name);

    constructor(private readonly service: TripService) {}

    @Mutation(() => TripOutput)
    @UseGuards(JwtAuthGuard)
    createTrip(@Args('input') input: TripInput, @Context() context: { req: any }): Promise<TripOutput> {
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
    async deleteTrip(@Args('id') id: string, @Context() context: { req: any }) {
        const { req } = context;
        const role = req.user.role;
        if (role !== UserRole.ADMIN) {
            throw new Error('Only admins can create trips');
        }
        return await this.service.deleteTrip(id);
    }

    @Mutation(() => TripOutput)
    @UseGuards(JwtAuthGuard)
    updateTrip(@Args('input') input: UpdateTripInput, @Context() context: { req: any }): Promise<TripOutput> {
        const { req } = context;
        const role = req.user.role;
        if (role !== UserRole.ADMIN) {
            throw new Error('Only admins can create trips');
        }

        return this.service.updateTrip(input);
    }
    @Mutation(() => TripOutput)
    @UseGuards(JwtAuthGuard)
    tripBooking(@Args('input') input: BookTripRequest, @Context() context: { req: any }): Promise<TripBookingOutput> {
        const { req } = context;
        const role = req.user.role;
        if (role == UserRole.AGENCY) {
            throw new Error("admins can't create trips");
        }
        const user = req.user;

        return this.service.bookTrip(input, user);
    }
    @Query(() => GetAllBookedTripResponse)
    @UseGuards(JwtAuthGuard)
    async getAllBookedTrip(
        @Args('limit', { type: () => Number, nullable: true }) limit = 10,
        @Args('offset', { type: () => Number, nullable: true }) offset = 0,
        @Context() context: { req: any }
    ): Promise<GetAllBookedTripResponse> {
        const { req } = context;
        const user = req.user;
        const { booking, total } = await this.service.getAllBookedTrip(limit, offset, user);
        return {
            success: true,
            message: 'Booked Trip fetched successfully',
            booking,
            total,
        };
    }
}
