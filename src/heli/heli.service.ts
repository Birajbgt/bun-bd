import { Injectable, Logger } from '@nestjs/common';
import {
    BookHeliPackageRequest,
    CreateHeliPackageRequest,
    UpdateHeliPackageRequest,
    UpdateHeliReview,
} from '@/heli/heli.schema';
import { HeliRepository } from '@/heli/heli.repository';
import { HeliPackage } from '@/heli/entity/heli.entity';
import { HeliPackageBooking } from '@/heli/entity/heli-booking.entity';
import { NotificationService } from '@/notification/notification.service';
import { GetBookedTripInput } from '@/trip/trip.schema';

@Injectable()
export class HeliService {
    private readonly logger = new Logger(HeliService.name);

    constructor(
        private readonly repo: HeliRepository,
        private readonly notification: NotificationService
    ) {}
    async createHeliPackage(input: CreateHeliPackageRequest) {
        try {
            return await this.repo.createHeliPackage(input);
        } catch (error) {
            this.logger.error(error);
            throw error;
        }
    }
    async getHeliPackageById(id: string): Promise<HeliPackage | null> {
        try {
            return await this.repo.getHeliPackageById(id);
        } catch (error) {
            this.logger.error(error);
            throw error;
        }
    }

    async getAllHeliPackage(limit: number, offset: number): Promise<{ packages: HeliPackage[]; total: number }> {
        try {
            return await this.repo.getAllHeliPackage(limit, offset);
        } catch (error) {
            this.logger.error(error);
            throw error;
        }
    }
    async bookHeli(input: BookHeliPackageRequest) {
        const bookingDate = new Date(input.date);
        const now = new Date();
        if (bookingDate < now) {
            throw new Error('Booking date and time cannot be in the past');
        }
        try {
            const res = await this.repo.bookHeli(input);
            const fullName = [input.firstName, input.middleName, input.lastName].filter(Boolean).join(' ');

            const notification = {
                title: `Booking Trip: ${res?.title ?? ''}`,
                body: `${fullName} booked heli. ${input.numberOfPerson} person(s). Phone: ${input.phoneNumber}`,
            };

            await this.notification.sendNotificationToSuperAdmin(notification);
        } catch (error) {
            this.logger.error(error);
            throw error;
        }
    }
    async getAllBookedHeli(input: GetBookedTripInput): Promise<{ booking: HeliPackageBooking[]; total: number }> {
        try {
            return await this.repo.getAllBookingHeli(input);
        } catch (error) {
            this.logger.error(error);
            throw error;
        }
    }

    async getBookingHeliById(id: string): Promise<HeliPackageBooking | null> {
        try {
            return await this.repo.getBookingHeliById(id);
        } catch (error) {
            this.logger.error(error);
            throw error;
        }
    }

    async updateHeliPackage(input: UpdateHeliPackageRequest) {
        try {
            return await this.repo.updateHeliPackage(input);
        } catch (error) {
            this.logger.error(error);
            throw error;
        }
    }

    async updateHeliReview(input: UpdateHeliReview) {
        try {
            const res = await this.repo.updateReview(input);
            return {
                success: true,
                message: 'Heli package review updated successfully',
                package: res,
            };
        } catch (error) {
            this.logger.error(error);
            throw error;
        }
    }

    async getHeliReviewById(id: string) {
        try {
            const review = await this.repo.findOneReview(id);

            if (!review) {
                return {
                    success: false,
                    message: 'Heli package review not found',
                    review: null,
                };
            }
            return {
                success: true,
                message: 'Heli package review retrieved successfully',
                review,
            };
        } catch (error) {
            return {
                success: false,
                message: error.message,
                review: null,
            };
        }
    }
}
