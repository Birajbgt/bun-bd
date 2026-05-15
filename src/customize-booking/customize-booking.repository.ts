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

        if (input.packageType === PackageType.TRIP) {
            const trip = await this.dataSource.getRepository(TripEntity).findOneBy({ id: packageId });
            if (!trip) {
                throw new BadRequestException(`No TRIP package found with id "${packageId}"`);
            }
        } else if (input.packageType === PackageType.HELI) {
            const heli = await this.dataSource.getRepository(HeliPackage).findOneBy({ id: packageId });
            if (!heli) {
                throw new BadRequestException(`No HELI package found with id "${packageId}"`);
            }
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

        await this.emailUtil.sendEmail(fromEmail, 'customize-booking', { booking }, 'New Customize Booking');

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
