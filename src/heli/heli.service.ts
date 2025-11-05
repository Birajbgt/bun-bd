import { Injectable, Logger } from '@nestjs/common';
import { BookHeliPackageRequest, CreateHeliPackageRequest, UpdateHeliPackageRequest } from '@/heli/heli.schema';
import { HeliRepository } from '@/heli/heli.repository';
import { HeliPackage } from '@/heli/entity/heli.entity';
import { HeliPackageBooking } from '@/heli/entity/heli-booking.entity';

@Injectable()
export class HeliService {
    private readonly logger = new Logger(HeliService.name);

    constructor(private readonly repo: HeliRepository) {}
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
        try {
            return await this.repo.bookHeli(input);
        } catch (error) {
            this.logger.error(error);
            throw error;
        }
    }
    async getAllBookedHeli(limit: number, offset: number): Promise<{ booking: HeliPackageBooking[]; total: number }> {
        try {
            return await this.repo.getAllBookingHeli(limit, offset);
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
}
