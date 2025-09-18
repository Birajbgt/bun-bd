import { Injectable, Logger } from '@nestjs/common';
import { TripQueryRepository } from '@/trip-query/trip-query.repository';
import { TripQueryInput, TripQueryListOutput } from '@/trip-query/trip-query.schema';
import { GroupQueryListOutput } from '@/group-query/group-query.schema';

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
    async getAllTripsQuery(user: any): Promise<TripQueryListOutput | null> {
        if (user.role === 'ADMIN') {
            return this.repo.getAllTripQueries();
        }
        if (user.role === 'AGENCY') {
            return await this.repo.getTripQueriesByAgency(user.id);
        } else {
            return await this.repo.getTripQueryByUserId(user.id);
        }
    }
}
