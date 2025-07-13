import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { AdminEntity } from '@/admin/admin.entity';

@Injectable()
export class AdminService {
    constructor(private readonly dataSource: DataSource) {}

    async getAdminById(id: string): Promise<AdminEntity> {
        const adminRepo = this.dataSource.getRepository(AdminEntity);
        const admin = await adminRepo.findOneBy({
            id: id,
        });

        if (!admin) {
            throw new Error('Admin not found');
        }

        return admin;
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
