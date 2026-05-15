import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import { Logger, UnauthorizedException, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { TripService } from '@/trip/trip.service';
import { UserRole } from '@/common/enum/user.enum';
import {
    BookTripRequest,
    GetAllBookedTripResponse,
    GetBookedTripInput,
    GetTripInput,
    TripBookingOutput,
    TripInput,
    TripListQueryOutput,
    TripOutput,
    TripReviewOutput,
    UpdateReview,
    UpdateTripInput,
} from '@/trip/trip.schema';
import { CommonResponse } from '@/common/schemas/common.schema';
import { TokenUtil } from '@/common/utils/token.util';

@Resolver()
export class TripResolver {
    private readonly logger = new Logger(TripResolver.name);

    constructor(
        private readonly service: TripService,
        private readonly tokenUtil: TokenUtil
    ) {}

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

    @Mutation(() => TripOutput)
    @UseGuards(JwtAuthGuard)
    updateReviewTrip(@Args('input') input: UpdateReview, @Context() context: { req: any }) {
        const { req } = context;
        const role = req.user.role;
        if (role !== UserRole.ADMIN) {
            throw new Error('Only admins can create trips');
        }

        return this.service.updateReviewTrip(input);
    }

    @Query(() => TripListQueryOutput)
    async getAllTrips(@Args('input') input: GetTripInput, @Context() context: { req: any }) {
        const authHeader = context.req.headers['authorization'] as string | undefined;
        let isAdmin = false;

        if (authHeader) {
            try {
                const token = authHeader.split(' ')[1];
                const decoded = this.tokenUtil.decodeToken(token);

                if (!decoded || !decoded.role) {
                    throw new UnauthorizedException('Invalid token');
                }
                isAdmin = decoded.role === UserRole.ADMIN;
            } catch (error) {
                throw new UnauthorizedException('Invalid or expired token');
            }
        }
        return await this.service.getAllTrips(
            isAdmin,
            input.publish,
            input.category,
            input.domain,
            input.featured,
            input.limit,
            input.offset
        );
    }

    @Query(() => TripOutput)
    async getTripById(@Args('id') id: string, @Context() context: { req: any }) {
        const authHeader = context.req.headers['authorization'] as string | undefined;
        let isAdmin = false;

        if (authHeader) {
            try {
                const token = authHeader.split(' ')[1];
                const decoded = this.tokenUtil.decodeToken(token);

                if (!decoded || !decoded.role) {
                    throw new UnauthorizedException('Invalid token');
                }

                isAdmin = decoded.role === UserRole.ADMIN;
            } catch (error) {
                throw new UnauthorizedException('Invalid or expired token');
            }
        }
        return await this.service.getTripById(id, isAdmin);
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
    tripBooking(@Args('input') input: BookTripRequest, @Context() context: { req: any }): Promise<TripBookingOutput> {
        const { req } = context;
        const role = req.user.role;
        if (role == UserRole.AGENCY) {
            throw new Error("admins can't create trips");
        }
        const user = req.user;

        return this.service.bookTrip(input, user);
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
    @Query(() => GetAllBookedTripResponse)
    @UseGuards(JwtAuthGuard)
    async getAllBookedTrip(
        @Args('input') input: GetBookedTripInput,
        @Context() context: { req: any }
    ): Promise<GetAllBookedTripResponse> {
        const { req } = context;
        const user = req.user;
        const { booking, total } = await this.service.getAllBookedTrip(input, user);
        return {
            success: true,
            message: 'Booked Trip fetched successfully',
            booking,
            total,
        };
    }

    @Query(() => TripReviewOutput)
    async getTripReviewById(@Args('id') id: string, @Context() context: { req: any }) {
        const authHeader = context.req.headers['authorization'] as string | undefined;
        let isAdmin = false;

        if (authHeader) {
            try {
                const token = authHeader.split(' ')[1];
                const decoded = this.tokenUtil.decodeToken(token);

                if (!decoded || !decoded.role) {
                    throw new UnauthorizedException('Invalid token');
                }

                isAdmin = decoded.role === UserRole.ADMIN;
            } catch (error) {
                throw new UnauthorizedException('Invalid or expired token');
            }
        }
        return await this.service.getTripReviewByById(id, isAdmin);
    }
}
