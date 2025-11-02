import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { EmailUtil } from '@/common/utils/email.util';
import { AdminEntity } from '@/admin/admin.entity';
import { AdminRole } from '@/common/enum/admin.enum';
import { CreateHeliPackageRequest } from '@/heli/heli.schema';
import { HeliPackage } from '@/heli/entity/heli.entity';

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
            title: input.title,
            description: input.description,
            currency: input.currency,
            price: input.price,
            numberOfPerson: input.numberOfPerson,
            dates: input.dates,
        });

        await repo.save(heliPackage);
        const superAdmin = await adminRepo.findOne({ where: { role: AdminRole.SUPERADMIN } });
        if (!superAdmin) {
            throw new Error('Super admin not found');
        }
        await this.emailUtil.sendEmail(superAdmin.email, 'contact', { heliPackage }, 'helicopter data');
        return heliPackage;
    }
    async getById(id: string): Promise<HeliPackage | null> {
        const repo = this.dataSource.getRepository(HeliPackage);

        return await repo.findOneBy({ id });
    }

    async getAll(limit: number, offset: number): Promise<{ packages: HeliPackage[]; total: number }> {
        const repo = this.dataSource.getRepository(HeliPackage);
        const [packages, total] = await repo.findAndCount({
            skip: offset,
            take: limit,
            order: { createdAt: 'DESC' },
        });
        return { packages, total };
    }
}
