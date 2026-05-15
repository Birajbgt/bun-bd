import { Injectable, NotFoundException, ConflictException, Logger } from '@nestjs/common';
import { CustomizeBookingRepository } from './customize-booking.repository';
import { CustomizeBookingEntity } from '@/customize-booking/customize-booking.entity';
import {
    CreateCustomizeBookingInput,
    PaginatedCustomizeBookings,
    PaginationInput,
    UpdateCustomizeBookingInput,
} from '@/customize-booking/customize-booking.schema';

@Injectable()
export class CustomizeBookingService {
    private logger = new Logger(CustomizeBookingService.name);

    constructor(private readonly customizeBookingRepository: CustomizeBookingRepository) {}

    async createCustomizeBooking(input: CreateCustomizeBookingInput): Promise<CustomizeBookingEntity> {
        try {
            return await this.customizeBookingRepository.createCustomizeBooking(input);
        } catch (error) {
            this.logger.error(error);
            throw error;
        }
    }

    async findAll(pagination: PaginationInput): Promise<PaginatedCustomizeBookings> {
        const { skip = 0, take = 10 } = pagination;
        const [items, total] = await this.customizeBookingRepository.findAllPaginated(skip, take);
        return { items, total, skip, take };
    }

    async findOne(id: string): Promise<CustomizeBookingEntity> {
        const booking = await this.customizeBookingRepository.findById(id);
        if (!booking) {
            throw new NotFoundException(`Customize booking with id "${id}" not found.`);
        }
        return booking;
    }

    async findByEmail(email: string): Promise<CustomizeBookingEntity> {
        const booking = await this.customizeBookingRepository.findByEmail(email);
        if (!booking) {
            throw new NotFoundException(`Customize booking with email "${email}" not found.`);
        }
        return booking;
    }

    async findByPackageId(packageId: string): Promise<CustomizeBookingEntity[]> {
        return this.customizeBookingRepository.findByPackageId(packageId);
    }

    async update(input: UpdateCustomizeBookingInput): Promise<CustomizeBookingEntity> {
        const { id, ...rest } = input;
        const booking = await this.findOne(id);

        if (rest.email && rest.email !== booking.email) {
            const existing = await this.customizeBookingRepository.findByEmail(rest.email);
            if (existing) {
                throw new ConflictException(`A booking with email "${rest.email}" already exists.`);
            }
        }

        Object.assign(booking, rest);
        return this.customizeBookingRepository.save(booking);
    }

    async remove(id: string): Promise<boolean> {
        const booking = await this.findOne(id);
        await this.customizeBookingRepository.remove(booking);
        return true;
    }
}
