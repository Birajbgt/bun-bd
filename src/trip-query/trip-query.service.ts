import { Injectable, Logger } from '@nestjs/common';
import { TripQueryRepository } from '@/trip-query/trip-query.repository';
import { TripQueryInput, TripQueryListOutput } from '@/trip-query/trip-query.schema';

@Injectable()
export class TripQueryService {
    private logger = new Logger(TripQueryService.name);

    constructor(private readonly repo: TripQueryRepository) {}

    async createTripQuery(input: TripQueryInput, user: any) {
        try {
            const res = await this.repo.createTripQuery(input, user);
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
            const res= this.repo.getAllTripQueries(limit, offset);
            this.logger.log(`Trip Query: ${res}`);
            return res;
        }
        if (user.role === 'AGENCY') {
            const res = this.repo.getTripQueriesByAgency(user.id, limit, offset);
            this.logger.log(`Trip Query: ${res}`);
            return res;
        } else {
            const res= this.repo.getTripQueryByUserId(user.id, limit, offset);
            this.logger.log(`Trip Query: ${res}`);
            return res;
        }
    }

    async updateActiveTripQuery(tripId: string, isActive: boolean) {
        try {
            const res = await this.repo.updateTripQueryStatus(tripId, isActive);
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
}
