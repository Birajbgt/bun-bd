import { Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { AdminEntity } from '@/admin/admin.entity';
import { CreateAgencyRequest } from '@/admin/admin.schema';

@Injectable()
export class AdminService {
    constructor(private readonly dataSource: DataSource) {}

    async createSubAdmin(input: CreateAgencyRequest): Promise<AdminEntity> {
        try {
            const adminRepo = this.dataSource.getRepository(AdminEntity);
            const admin = adminRepo.create(input);
            return await adminRepo.save(admin);
        } catch (error) {
            console.error('Error creating sub-admin:', error);
            throw new InternalServerErrorException('Failed to create sub-admin');
        }
    }

    async getAdminByEmail(email: string): Promise<AdminEntity> {
        try {
            const adminRepo = this.dataSource.getRepository(AdminEntity);
            const admin = await adminRepo.findOneBy({ email });
            if (!admin) {
                throw new NotFoundException('Admin not found');
            }

            return admin;
        } catch (error) {
            if (error instanceof NotFoundException) throw error;
            console.error('Error fetching admin by email:', error);
            throw new InternalServerErrorException('Failed to retrieve admin');
        }
    }
}
