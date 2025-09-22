import { Injectable, Logger } from '@nestjs/common';
import { TripRepository } from '@/trip/trip.repository';
import { TripInput } from '@/trip/trip.schema';

@Injectable()
export class TripService {
    private logger = new Logger(TripService.name);

    constructor(private readonly repo: TripRepository) {}

    async createTrip(input: TripInput) {
        try {
            const res = await this.repo.createTrip(input);
            return {
                success: true,
                message: 'Trip created successfully',
                trip: res,
            };
        } catch (error) {
            this.logger.error(error);
            throw error;
        }
    }
}
