import { DataSource, Repository } from 'typeorm';
import { CustomizeBookingEntity } from '@/customize-booking/customize-booking.entity';
import { CreateCustomizeBookingInput } from '@/customize-booking/customize-booking.schema';
import { AdminEntity } from '@/admin/admin.entity';
import { EmailUtil } from '@/common/utils/email.util';
import { AdminRole } from '@/common/enum/admin.enum';
import { ConfigService } from '@nestjs/config';
import { PackageType } from '@/common/enum/customize.enum';
import { TripEntity } from '@/trip/entity/trip.entity';
import { HeliPackage } from '@/heli/entity/heli.entity';
import { Injectable, BadRequestException } from '@nestjs/common';

@Injectable()
export class CustomizeBookingRepository extends Repository<CustomizeBookingEntity> {
    constructor(
        private readonly dataSource: DataSource,
        private readonly emailUtil: EmailUtil,
        private readonly configService: ConfigService
    ) {
        super(CustomizeBookingEntity, dataSource.createEntityManager());
    }
    async createCustomizeBooking(input: CreateCustomizeBookingInput): Promise<CustomizeBookingEntity> {
        const repo = this.dataSource.getRepository(CustomizeBookingEntity);
        const adminRepo = this.dataSource.getRepository(AdminEntity);
        const packageId = String(input.packageId);

        let packageDetails: {
            title: string;
            description: string;
            price?: number;
            currency?: string;
        } | null = null;

        const isHeli = input.packageType === PackageType.HELI;
        const isTrip = input.packageType === PackageType.TRIP;

        if (isTrip) {
            const trip = await this.dataSource.getRepository(TripEntity).findOneBy({ id: packageId });
            if (!trip) {
                throw new BadRequestException(`No TRIP package found with id "${packageId}"`);
            }
            packageDetails = {
                title: trip.title,
                description: trip.description,
                price: trip.price,
                currency: trip.currency,
            };
        } else if (isHeli) {
            const heli = await this.dataSource.getRepository(HeliPackage).findOneBy({ id: packageId });
            if (!heli) {
                throw new BadRequestException(`No HELI package found with id "${packageId}"`);
            }
            packageDetails = {
                title: heli.title,
                description: heli.description,
                price: Number(heli.price),
                currency: heli.currency,
            };
        }

        const booking = repo.create({
            name: input.name,
            email: input.email,
            phone: input.phone,
            packageType: input.packageType,
            numberOfPerson: input.numberOfPerson,
            packageId: input.packageId,
            message: input.message,
        });
        await repo.save(booking);

        const superAdmin = await adminRepo.findOne({ where: { role: AdminRole.SUPERADMIN } });
        if (!superAdmin) {
            throw new Error('Super admin not found');
        }

        const fromEmail =
            this.configService.get<string>('TRIP_EMAIL_USER') || this.configService.get<string>('EMAIL_USER') || '';

        await this.emailUtil.sendEmail(
            fromEmail,
            'customize-booking',
            {
                booking,
                packageDetails,
                isHeli,
                isTrip,
                packageIcon: isHeli ? '🚁' : '🏔️',
                packageLabel: isHeli ? 'Helicopter' : 'Trip',
                badgeColor: isHeli ? '#1a6fa8' : '#1a7a3e',
                badgeBg: isHeli ? '#e8f4fd' : '#e8f7ee',
            },
            'New Customize Booking'
        );

        return booking;
    }

    async findById(id: string): Promise<CustomizeBookingEntity | null> {
        return this.findOne({ where: { id } });
    }

    async findByEmail(email: string): Promise<CustomizeBookingEntity | null> {
        return this.findOne({ where: { email } });
    }

    async findByPackageId(packageId: string): Promise<CustomizeBookingEntity[]> {
        return this.find({ where: { packageId } });
    }

    async findAllPaginated(skip: number, take: number): Promise<[CustomizeBookingEntity[], number]> {
        return this.findAndCount({ skip, take, order: { createdAt: 'DESC' } });
    }
}
