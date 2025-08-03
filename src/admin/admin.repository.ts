import { Injectable, Logger } from '@nestjs/common';
import { DataSource, Not } from 'typeorm';
import { AdminEntity } from '@/admin/admin.entity';
import { AdminRole } from '@/common/enum/admin.enum';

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

    async getAllSubAdmins(limit: number, offset: number): Promise<[admins: AdminEntity[], total: number]> {
        try {
            const adminRepo = this.dataSource.getRepository(AdminEntity);
            return await adminRepo.findAndCount({
                skip: offset,
                take: limit,
                where: { role: Not(AdminRole.SUPERADMIN) },
                select: ['id', 'name', 'email', 'nationality', 'phone'],
            });
        } catch (error) {
            this.logger.error('Error fetching sub-admins:', error);
            throw error;
        }
    }

    async getSubAdminById(id: string): Promise<AdminEntity | null> {
        try {
            const adminRepo = this.dataSource.getRepository(AdminEntity);

            const admin = await adminRepo.findOne({
                where: {
                    id,
                    role: Not(AdminRole.SUPERADMIN),
                },
                select: ['id', 'name', 'email', 'phone', 'nationality', 'address', 'dateOfBirth', 'gender'],
            });

            if (!admin) {
                this.logger.warn(`Sub-admin not found or is a SUPERADMIN with ID: ${id}`);
                return null;
            }

            return admin;
        } catch (error) {
            this.logger.error('Error fetching sub-admin by ID:', error);
            throw error;
        }
    }

    async getAdminIdAndHashedPasswordByEmail(
        email: string
    ): Promise<Pick<AdminEntity, 'id' | 'hashedPassword' | 'twoFactorEnabled' | 'email'> | null> {
        try {
            const adminRepo = this.dataSource.getRepository(AdminEntity);
            const admin = await adminRepo.findOne({
                where: { email },
                select: ['id', 'hashedPassword', 'twoFactorEnabled', 'email'],
            });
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

    async updateTwoFactorStatus(id: string, enable: boolean): Promise<void> {
        try {
            const adminRepo = this.dataSource.getRepository(AdminEntity);
            await adminRepo.update(id, { twoFactorEnabled: enable });
        } catch (error) {
            this.logger.error(`Error updating 2FA status for admin ${id}:`, error);
            throw error;
        }
    }
}
