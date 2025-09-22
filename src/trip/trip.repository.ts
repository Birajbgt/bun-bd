import { Injectable, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { AgentEntity } from '@/agent/agent.entity';
import { TripInput } from '@/trip/trip.schema';
import { TripEntity } from '@/trip/trip.entity';

@Injectable()
export class TripRepository {
    private readonly logger = new Logger(TripRepository.name);
    constructor(private readonly dataSource: DataSource) {}

    async createTrip(input: TripInput): Promise<TripEntity> {
        try {
            const tripRepo = this.dataSource.getRepository(TripEntity);

            return await tripRepo.save(
                tripRepo.create({
                    title: input.title,
                    description: input.description,
                    price: input.price,
                    currency: input.currency,
                    freeCancellation: input.freeCancellation || false,
                    payLater: input.payLater || false,
                    destinationCity: input.destinationCity,
                    destinationCountry: input.destinationCountry,
                    facilities: input.facilities || [],
                    itinerary: input.itinerary || [],
                    images: input.images,
                })
            );
        } catch (error) {
            this.logger.error('Error creating trip', error);
            throw error;
        }
    }
}
