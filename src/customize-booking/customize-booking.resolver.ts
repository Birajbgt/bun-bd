import { Resolver, Query, Mutation, Args, ID } from '@nestjs/graphql';
import { CustomizeBookingService } from './customize-booking.service';
import { CustomizeBookingEntity } from '@/customize-booking/customize-booking.entity';
import {
    CreateCustomizeBookingInput,
    CreateCustomizeBookingResponse,
    PaginatedCustomizeBookings,
    PaginationInput,
    UpdateCustomizeBookingInput,
} from '@/customize-booking/customize-booking.schema';

@Resolver(() => CustomizeBookingEntity)
export class CustomizeBookingResolver {
    constructor(private readonly customizeBookingService: CustomizeBookingService) {}


    @Mutation(() => CreateCustomizeBookingResponse)
    async createCustomizeBooking(
        @Args('input') input: CreateCustomizeBookingInput
    ): Promise<CreateCustomizeBookingResponse> {
        const booking = await this.customizeBookingService.createCustomizeBooking(input);
        return {
            success: true,
            message: 'Customize booking created successfully',
            id: booking.id,
        };
    }
    @Mutation(() => CustomizeBookingEntity, {
        description: 'Update an existing customize booking',
    })
    updateCustomizeBooking(@Args('input') input: UpdateCustomizeBookingInput): Promise<CustomizeBookingEntity> {
        return this.customizeBookingService.update(input);
    }

    @Mutation(() => Boolean, {
        description: 'Delete a customize booking by ID',
    })
    removeCustomizeBooking(@Args('id', { type: () => ID }) id: string): Promise<boolean> {
        return this.customizeBookingService.remove(id);
    }


    @Query(() => PaginatedCustomizeBookings, {
        description: 'Get all customize bookings (paginated)',
    })
    customizeBookings(
        @Args('pagination', { nullable: true, defaultValue: {} })
        pagination: PaginationInput
    ): Promise<PaginatedCustomizeBookings> {
        return this.customizeBookingService.findAll(pagination);
    }

    @Query(() => CustomizeBookingEntity, {
        description: 'Get a single customize booking by ID',
    })
    customizeBooking(@Args('id', { type: () => ID }) id: string): Promise<CustomizeBookingEntity> {
        return this.customizeBookingService.findOne(id);
    }

    @Query(() => CustomizeBookingEntity, {
        description: 'Get a customize booking by email',
    })
    customizeBookingByEmail(@Args('email') email: string): Promise<CustomizeBookingEntity> {
        return this.customizeBookingService.findByEmail(email);
    }

    @Query(() => [CustomizeBookingEntity], {
        description: 'Get all bookings for a specific package',
    })
    customizeBookingsByPackage(@Args('packageId') packageId: string): Promise<CustomizeBookingEntity[]> {
        return this.customizeBookingService.findByPackageId(packageId);
    }
}
