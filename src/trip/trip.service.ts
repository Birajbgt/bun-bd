import { Injectable, Logger } from '@nestjs/common';
import { TripRepository } from '@/trip/trip.repository';
import { BookTripRequest, TripInput, UpdateTripInput } from '@/trip/trip.schema';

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

    async getAllTrips(limit: number = 0, offset: number = 10) {
        try {
            const result = await this.repo.findAll(limit, offset);

            return {
                success: true,
                message: 'Trips retrieved successfully',
                items: result.data,
                total: result.total,
            };
        } catch (error) {
            return {
                success: false,
                message: error.message,
                items: null,
                total: 0,
            };
        }
    }

    async getTripById(id: string) {
        try {
            const trip = await this.repo.findOne(id);

            if (!trip) {
                return {
                    success: false,
                    message: 'Trip not found',
                    trip: null,
                };
            }

            return {
                success: true,
                message: 'Trip retrieved successfully',
                trip: trip,
            };
        } catch (error) {
            return {
                success: false,
                message: error.message,
                trip: null,
            };
        }
    }

    async deleteTrip(id: string) {
        try {
            const deleted = await this.repo.deleteTrip(id);

            if (!deleted) {
                return {
                    success: false,
                    message: 'Trip not found or could not be deleted',
                };
            }

            return {
                success: true,
                message: 'Trip deleted successfully',
            };
        } catch (error) {
            return {
                success: false,
                message: error.message,
            };
        }
    }

    async updateTrip(input: UpdateTripInput) {
        try {
            const res = await this.repo.updateTrip(input);
            return {
                success: true,
                message: 'Trip updated successfully',
                trip: res,
            };
        } catch (error) {
            this.logger.error(error);
            throw error;
        }
    }
    async bookTrip(input: BookTripRequest, user: any) {
        try {
            const res = await this.repo.bookTrip(input, user);
            return {
                success: true,
                message: 'Trip booked successfully',
                booking: res,
            };
        } catch (error) {
            this.logger.error(error);
            throw error;
        }
    }
}
