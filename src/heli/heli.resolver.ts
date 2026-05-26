import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import { Logger, UnauthorizedException, UseGuards } from '@nestjs/common';
import { CommonResponse } from '@/common/schemas/common.schema';
import {
    BookHeliPackageRequest,
    CreateHeliPackageRequest,
    GetAllBookedHeliResponse,
    GetAllHeliPackageResponse,
    GetBookingHeliByIdResponse,
    GetHeliPackageByIdResponse,
    HeliPackageOutput,
    HeliReviewOutput,
    UpdateHeliPackageRequest,
    UpdateHeliReview,
} from '@/heli/heli.schema';
import { HeliService } from '@/heli/heli.service';
import { GetBookedTripInput } from '@/trip/trip.schema';
import { UserRole } from '@/common/enum/user.enum';
import { TokenUtil } from '@/common/utils/token.util';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';

@Resolver()
export class HeliResolver {
    private readonly logger = new Logger(HeliResolver.name);

    constructor(
        private readonly service: HeliService,
        private readonly tokenUtil: TokenUtil
    ) {}
    @Mutation(() => CommonResponse)
    async createHeliPackage(@Args('input') input: CreateHeliPackageRequest): Promise<CommonResponse> {
        await this.service.createHeliPackage(input);
        return {
            success: true,
            message: 'Heli Package  created successfully',
        };
    }

    @Query(() => GetHeliPackageByIdResponse)
    async getHeliPackageById(@Args('id') id: string): Promise<GetHeliPackageByIdResponse> {
        const heliPackage = await this.service.getHeliPackageById(id);
        return {
            success: true,
            message: heliPackage ? 'Heli Package fetched successfully' : 'Package not found',
            package: heliPackage ?? undefined,
        };
    }
    @Query(() => GetAllHeliPackageResponse)
    async getAllHeliPackage(
        @Args('limit', { type: () => Number, nullable: true }) limit = 10,
        @Args('offset', { type: () => Number, nullable: true }) offset = 0
    ): Promise<GetAllHeliPackageResponse> {
        const { packages, total } = await this.service.getAllHeliPackage(limit, offset);
        return {
            success: true,
            message: 'Heli Package fetched successfully',
            packages,
            total,
        };
    }

    @Mutation(() => CommonResponse)
    async bookHeli(@Args('input') input: BookHeliPackageRequest): Promise<CommonResponse> {
        const bookingDate = new Date(input.date);
        const now = new Date();
        if (bookingDate < now) {
            throw Error('Booking date and time cannot be in the past');
        }

        await this.service.bookHeli(input);
        return {
            success: true,
            message: 'Heli Package  booked successfully',
        };
    }

    @Query(() => GetAllBookedHeliResponse)
    async getAllBookedHeli(@Args('input') input: GetBookedTripInput): Promise<GetAllBookedHeliResponse> {
        const { booking, total } = await this.service.getAllBookedHeli(input);
        return {
            success: true,
            message: 'Booked Heli fetched successfully',
            booking,
            total,
        };
    }

    @Query(() => GetBookingHeliByIdResponse)
    async getBookingHeliById(@Args('id') id: string): Promise<GetBookingHeliByIdResponse> {
        const heliPackage = await this.service.getBookingHeliById(id);
        return {
            success: true,
            message: heliPackage ? 'Booking Heli Package fetched successfully' : 'Package not found',
            package: heliPackage ?? undefined,
        };
    }

    @Mutation(() => CommonResponse)
    async updateHeliPackage(@Args('input') input: UpdateHeliPackageRequest): Promise<CommonResponse> {
        this.logger.log('Updating Heli Package');
        await this.service.updateHeliPackage(input);
        return {
            success: true,
            message: 'Heli Package updated successfully',
        };
    }

    @Mutation(() => HeliPackageOutput)
    @UseGuards(JwtAuthGuard)
    updateHeliReview(@Args('input') input: UpdateHeliReview, @Context() context: { req: any }) {
        const { req } = context;
        const role = req.user.role;
        if (role !== UserRole.ADMIN) {
            throw new Error('Only admins can update heli reviews');
        }

        return this.service.updateHeliReview(input);
    }

    @Query(() => HeliReviewOutput)
    async getHeliReviewById(@Args('id') id: string, @Context() context: { req: any }) {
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

        return await this.service.getHeliReviewById(id);
    }
}
