import { DataSource } from 'typeorm';
import { Injectable } from '@nestjs/common';
import { AdminEntity } from '@/admin/admin.entity';
import { CreateAgencyRequest } from '@/admin/admin.schema';

@Injectable()
export class AdminService {
    constructor(private readonly dataSource: DataSource) {}

    async createSubAdmin(input: CreateAgencyRequest): Promise<AdminEntity> {
        const adminRepo = this.dataSource.getRepository(AdminEntity);
        const admin = adminRepo.create(input);
        return adminRepo.save(admin);
    }

    async getAdminByEmail(email: string): Promise<AdminEntity> {
        const adminRepo = this.dataSource.getRepository(AdminEntity);
        const admin = await adminRepo.findOneBy({
            email,
        });

        if (!admin) {
            throw new Error('Admin not found');
        }

        return admin;
    }
}
