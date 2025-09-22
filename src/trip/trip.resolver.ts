import { Args, Context, Mutation, Resolver } from '@nestjs/graphql';
import { Logger, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { TripService } from '@/trip/trip.service';
import { UserRole } from '@/common/enum/user.enum';
import { TripInput, TripOutput } from '@/trip/trip.schema';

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
}
