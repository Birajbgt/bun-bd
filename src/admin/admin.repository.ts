import { Injectable, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { AdminEntity } from '@/admin/admin.entity';

@Injectable()
export class AdminRepository {
    private readonly logger = new Logger(AdminRepository.name);

    constructor(private readonly dataSource: DataSource) {}

    async createSubAdmin(input: AdminEntity): Promise<string> {
        try {
            const adminRepo = this.dataSource.getRepository(AdminEntity);
            const admin = adminRepo.create(input);
            await adminRepo.save(admin);
            return admin.id;
        } catch (error) {
            this.logger.error('Error creating sub-admin:', error);
            throw error;
        }
    }

    async getAdminByEmail(email: string): Promise<AdminEntity | null> {
        try {
            const adminRepo = this.dataSource.getRepository(AdminEntity);
            const admin = await adminRepo.findOneBy({ email });
            if (!admin) {
                this.logger.error('Admin not found with email: ' + email + '');
                return null;
            }
            return admin;
        } catch (error) {
            this.logger.error('Error fetching admin by email:', error);
            throw error;
        }
    }
}
