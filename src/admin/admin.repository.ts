import { Injectable, Logger } from '@nestjs/common';
import { DataSource, Not } from 'typeorm';
import { Admin } from '@/admin/admin.entity';
import { AdminRole } from '@/common/enum/admin.enum';

@Injectable()
export class AdminRepository {
    private readonly logger = new Logger(AdminRepository.name);

    constructor(private readonly dataSource: DataSource) {}

    async createSubAdmin(input: Admin): Promise<string> {
        try {
            const adminRepo = this.dataSource.getRepository(Admin);
            const admin = adminRepo.create(input);
            await adminRepo.save(admin);
            return admin.id;
        } catch (error) {
            this.logger.error('Error creating sub-admin:', error);
            throw error;
        }
    }

    async getAllSubAdmins(limit: number, offset: number): Promise<[admins: Admin[], total: number]> {
        try {
            const adminRepo = this.dataSource.getRepository(Admin);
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

    async getSubAdminById(id: string): Promise<Admin | null> {
        try {
            const adminRepo = this.dataSource.getRepository(Admin);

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
    ): Promise<Pick<Admin, 'id' | 'hashedPassword'> | null> {
        try {
            const adminRepo = this.dataSource.getRepository(Admin);
            const admin = await adminRepo.findOne({
                where: { email },
                select: ['id', 'hashedPassword'],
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
}
