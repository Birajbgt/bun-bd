import { Injectable, Logger } from '@nestjs/common';
import { TripRepository } from '@/trip/trip.repository';
import { BookTripRequest, GetBookedTripInput, TripInput, UpdateReview, UpdateTripInput } from '@/trip/trip.schema';
import { UserRole } from '@/common/enum/user.enum';
import { TripBooking } from '@/trip/entity/trip-booking.entity';
import { TripCategory } from '@/common/enum/trip.enum';
import { NotificationService } from '@/notification/notification.service';
import { DomainEnum } from '@/common/enum/domain.enum';

@Injectable()
export class TripService {
    private logger = new Logger(TripService.name);

    constructor(
        private readonly repo: TripRepository,
        private readonly notification: NotificationService
    ) {}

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

    async getAllTrips(
        isAdmin: boolean,
        publish?: boolean,
        category?: TripCategory,
        domain?: DomainEnum,
        featured?: boolean,
        limit?: number,
        offset?: number
    ) {
        try {
            const result = await this.repo.findAll(isAdmin, publish, category, domain, featured, limit, offset);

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

    async getTripById(id: string, isAdmin: boolean) {
        try {
            const trip = await this.repo.findOne(id, isAdmin);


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
            const fullName = [input.firstName, input.middleName, input.lastName].filter(Boolean).join(' ');

            const notification = {
                title: `Booking Trip: ${res?.title ?? ''}`,
                body: `${fullName} booked trip for ${input.numberOfPerson} person(s). Phone: ${input.phone}`,
            };

            await this.notification.sendNotificationToSuperAdmin(notification);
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
    async getAllBookedTrip(input: GetBookedTripInput, user: any): Promise<{ booking: TripBooking[]; total: number }> {
        const userRole = user.role;
        const userId = user.id;
        if (!userRole) {
            throw new Error('User role is required');
        }
        try {
            if (userRole == UserRole.ADMIN) {
                return await this.repo.getAllBookingTrip(input);
            } else {
                return await this.repo.getAllBookingTripByUser(userId, userRole, input);
            }
        } catch (error) {
            this.logger.error(error);
            throw error;
        }
    }

    async updateReviewTrip(input: UpdateReview) {
        try {
            const res = await this.repo.updateReview(input);
            return {
                success: true,
                message: 'Trip Review created successfully',
                trip: res,
            };
        } catch (error) {
            this.logger.error(error);
            throw error;
        }
    }
    async getTripReviewByById(id: string, isAdmin: boolean) {
        try {
            const review = await this.repo.findOneReview(id, isAdmin);

            if (!review) {
                return {
                    success: false,
                    message: 'Trip review not found',
                    review: null,
                };
            }
            return {
                success: true,
                message: 'Trip retrieved successfully',
                review: review,
            };
        } catch (error) {
            return {
                success: false,
                message: error.message,
                trip: null,
            };
        }
    }
}
