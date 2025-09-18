import { Injectable, Logger } from '@nestjs/common';
import { TripQueryRepository } from '@/trip-query/trip-query.repository';
import { TripQueryInput, TripQueryListOutput } from '@/trip-query/trip-query.schema';

@Injectable()
export class TripQueryService {
    private logger = new Logger(TripQueryService.name);

    constructor(private readonly repo: TripQueryRepository) {}

    createTripQuery(input: TripQueryInput, user: any): any {
        try {
            const res = this.repo.createTripQuery(input, user);
            return {
                success: true,
                message: 'Trip Query created successfully',
                data: res,
            };
        } catch (error) {
            this.logger.error(error);
            throw error;
        }
    }

    getTripQuery(input: string): any {
        try {
            return this.repo.getTripDestinationsByTripId(input);
        } catch (error) {
            this.logger.error(error);
            throw error;
        }
    }
    async getAllTripsQuery(user: any, limit: number, offset: number): Promise<TripQueryListOutput> {
        if (user.role === 'ADMIN') {
            return this.repo.getAllTripQueries(limit, offset);
        }
        if (user.role === 'AGENCY') {
            return this.repo.getTripQueriesByAgency(user.id, limit, offset);
        } else {
            return this.repo.getTripQueryByUserId(user.id, limit, offset);
        }
    }
}
