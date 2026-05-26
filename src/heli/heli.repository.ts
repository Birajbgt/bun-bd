import { Injectable, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { EmailUtil } from '@/common/utils/email.util';
import { AdminEntity } from '@/admin/admin.entity';
import { AdminRole } from '@/common/enum/admin.enum';
import {
    BookHeliPackageRequest,
    CreateHeliPackageRequest,
    UpdateHeliPackageRequest,
    UpdateHeliReview,
} from '@/heli/heli.schema';
import { HeliPackage } from '@/heli/entity/heli.entity';
import { HeliPackageBooking } from '@/heli/entity/heli-booking.entity';
import { GetBookedTripInput } from '@/trip/trip.schema';
import { TripReview } from '@/trip/entity/trip.entity';
import { generateSlug } from '@/common/utils/slugify.util';

@Injectable()
export class HeliRepository {
    constructor(
        private readonly dataSource: DataSource,
        private readonly emailUtil: EmailUtil
    ) {}
    async createHeliPackage(input: CreateHeliPackageRequest): Promise<HeliPackage> {
        const repo = this.dataSource.getRepository(HeliPackage);
        const adminRepo = this.dataSource.getRepository(AdminEntity);

        const heliPackage = repo.create({
            slugUrl: input.slugUrl ?? generateSlug(input.title),
            title: input.title,
            description: input.description,
            currency: input.currency,
            packageType: input.packageType,
            price: input.price,
            numberOfPerson: input.numberOfPerson,
            dates: input.dates,
            schedule: input.schedule,
            imageUrl: input.imageUrl,
            faq: input.faq || [],
            review: input.review ? (input.review as unknown as TripReview) : undefined,
            notes: input.notes,
        });

        await repo.save(heliPackage);
        const superAdmin = await adminRepo.findOne({ where: { role: AdminRole.SUPERADMIN } });
        if (!superAdmin) {
            throw new Error('Super admin not found');
        }
        await this.emailUtil.sendEmail(superAdmin.email, 'contact', { heliPackage }, 'helicopter data');
        return heliPackage;
    }
    async getHeliPackageById(id: string): Promise<HeliPackage | null> {
        const repo = this.dataSource.getRepository(HeliPackage);
        return await repo.findOne({
            where: [{ id }, { slugUrl: id }],
        });
    }

    async getAllHeliPackage(limit: number, offset: number): Promise<{ packages: HeliPackage[]; total: number }> {
        const repo = this.dataSource.getRepository(HeliPackage);
        const [packages, total] = await repo.findAndCount({
            skip: offset,
            take: limit,
            order: { createdAt: 'DESC' },
        });
        return { packages, total };
    }

    async bookHeli(input: BookHeliPackageRequest): Promise<HeliPackageBooking> {
        const repo = this.dataSource.getRepository(HeliPackageBooking);
        const adminRepo = this.dataSource.getRepository(AdminEntity);

        const packageDetails = await this.getHeliPackageById(input.packageId);
        const bookingDate = new Date(input.date);
        const now = new Date();
        if (bookingDate < now) {
            throw new Error('Booking date and time cannot be in the past');
        }

        if (!packageDetails) {
            throw new NotFoundException('Package not found');
        }
        const superAdmin = await adminRepo.findOne({ where: { role: AdminRole.SUPERADMIN } });
        if (!superAdmin) {
            throw new Error('Super admin not found');
        }
        if (input.numberOfPerson > packageDetails.numberOfPerson) {
            throw new Error(`Only people less than ${packageDetails.numberOfPerson} person can book the heli package`);
        }

        const heliPackage = repo.create({
            firstName: input.firstName,
            lastName: input.lastName,
            email: input.email,
            packageType: packageDetails.packageType,
            currency: packageDetails.currency,
            price: packageDetails.price,
            phoneNumber: input.phoneNumber,
            numberOfPerson: input.numberOfPerson,
            date: input.date,
            packageId: input.packageId,
            title: packageDetails.title,
            description: packageDetails.description,
        });

        await repo.save(heliPackage);

        await this.emailUtil.sendEmail(superAdmin.email, 'heli', { heliPackage }, 'helicopter Detail');

        return heliPackage;
    }
    async getAllBookingHeli(input: GetBookedTripInput): Promise<{ booking: HeliPackageBooking[]; total: number }> {
        const where: any = {};
        if (input.id) {
            where.id = input.id;
        }
        const repo = this.dataSource.getRepository(HeliPackageBooking);
        const [booking, total] = await repo.findAndCount({
            where,
            skip: input.offset,
            take: input.limit,
            order: { createdAt: 'DESC' },
        });
        return { booking, total };
    }
    async getBookingHeliById(id: string): Promise<HeliPackageBooking | null> {
        const repo = this.dataSource.getRepository(HeliPackageBooking);

        return await repo.findOneBy({ id });
    }
    async updateHeliPackage(input: UpdateHeliPackageRequest): Promise<HeliPackage> {
        const repo = this.dataSource.getRepository(HeliPackage);
        const adminRepo = this.dataSource.getRepository(AdminEntity);

        const heliPackage = await repo.findOne({
            where: { id: input.id },
        });

        if (!heliPackage) {
            throw new Error('Heli package not found');
        }
        if (input.slugUrl !== undefined) heliPackage.slugUrl = input.slugUrl;
        if (input.title !== undefined) heliPackage.title = input.title;
        if (input.description !== undefined) heliPackage.description = input.description;
        if (input.currency !== undefined) heliPackage.currency = input.currency;
        if (input.packageType !== undefined) heliPackage.packageType = input.packageType;
        if (input.price !== undefined) heliPackage.price = input.price;
        if (input.numberOfPerson !== undefined) heliPackage.numberOfPerson = input.numberOfPerson;
        if (input.dates !== undefined) heliPackage.dates = input.dates;
        if (input.imageUrl !== undefined) heliPackage.imageUrl = input.imageUrl;
        if (input.schedule !== undefined) heliPackage.schedule = input.schedule;
        if (input.faq !== undefined) heliPackage.faq = input.faq;
        if (input.review !== undefined) heliPackage.review = input.review as unknown as TripReview;
        if (input.notes !== undefined) heliPackage.notes = input.notes;

        console.log(heliPackage);

        await repo.save(heliPackage);

        const superAdmin = await adminRepo.findOne({ where: { role: AdminRole.SUPERADMIN } });
        if (!superAdmin) {
            throw new Error('Super admin not found');
        }

        await this.emailUtil.sendEmail(superAdmin.email, 'contact', { heliPackage }, 'Helicopter Package Updated');

        return heliPackage;
    }

    async updateReview(input: UpdateHeliReview): Promise<HeliPackage> {
        const heliRepo = this.dataSource.getRepository(HeliPackage);

        const heli = await heliRepo.findOne({
            where: { id: input.id },
        });

        if (!heli) {
            throw new Error('Heli package not found');
        }

        if (input.review) {
            heli.review = {
                totalReview: input.review.totalReview,
                guideRating: input.review.guideRating,
                averageRating: input.review.averageRating,
                transport: input.review.transport,
                valueForMoney: input.review.valueForMoney,
                safetyRating: input.review.safetyRating,
                userReview:
                    input.review.userReview?.map((ur) => ({
                        userName: ur.userName,
                        userImage: ur.userImage,
                        rating: ur.rating,
                        createdAt: ur.createdAt,
                        review: ur.review
                            ? {
                                  title: ur.review.title,
                                  description: ur.review.description,
                                  image: ur.review.image ?? [],
                              }
                            : null,
                    })) ?? [],
            };
        }

        return await heliRepo.save(heli);
    }

    async findOneReview(id: string): Promise<TripReview | null> {
        try {
            const heliRepo = this.dataSource.getRepository(HeliPackage);
            const heli = await heliRepo.findOne({
                where: { id },
                select: ['review'],
            });

            return heli?.review ?? null;
        } catch (error) {
            throw error;
        }
    }
}
