import { Injectable, Logger } from '@nestjs/common';
import { DataSource, Not } from 'typeorm';
import { AdminEntity } from '@/admin/admin.entity';
import { AdminRole } from '@/common/enum/admin.enum';
import { UpdateAdminMarkupInput, UpdatePermissionsInput } from '@/admin/admin.schema';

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

    async getAllSubAdmins(limit?: number, offset?: number): Promise<[admins: AdminEntity[], total: number]> {
        try {
            const adminRepo = this.dataSource.getRepository(AdminEntity);
            return await adminRepo.findAndCount({
                skip: offset,
                take: limit,
                where: { role: Not(AdminRole.SUPERADMIN) },
                order: {
                    createdAt: 'DESC',
                },
                select: [
                    'id',
                    'name',
                    'email',
                    'nationality',
                    'phone',
                    'role',
                    'createdAt',
                    'id',
                    'gender',
                    'dateOfBirth',
                    'address',
                    'isBlocked',
                    'isPhoneVerified',
                    'isEmailVerified',
                    'blockExpireTimestamp',
                ],
            });
        } catch (error) {
            this.logger.error('Error fetching sub-admins:', error);
            throw error;
        }
    }

    async findAllIds(): Promise<{ id: string }[]> {
        try {
            const adminRepo = this.dataSource.getRepository(AdminEntity);
            return await adminRepo.find({ select: ['id'] });
        } catch (error) {
            this.logger.error('Error fetching all admin ids:', error);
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
                select: [
                    'id',
                    'name',
                    'email',
                    'phone',
                    'nationality',
                    'address',
                    'dateOfBirth',
                    'gender',
                    'permissions',
                    'secondaryPhone',
                    'secondaryEmail',
                    'createdAt',
                    'blockExpireTimestamp',
                    'isBlocked',
                    'isPhoneVerified',
                    'isEmailVerified',
                    'role',
                    'twoFactorEnabled',
                ],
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

    async getAllAdminById(id: string): Promise<AdminEntity | null> {
        try {
            const adminRepo = this.dataSource.getRepository(AdminEntity);

            const admin = await adminRepo.findOne({
                where: {
                    id,
                },
                select: [
                    'id',
                    'name',
                    'email',
                    'phone',
                    'nationality',
                    'address',
                    'dateOfBirth',
                    'gender',
                    'role',
                    'userMarkupValue',
                    'agencyMarkupValue',
                    'createdAt',
                    'permissions',
                    'secondaryPhone',
                    'secondaryEmail',
                ],
            });

            if (!admin) {
                this.logger.warn(`admin not found : ${id}`);
                return null;
            }

            return admin;
        } catch (error) {
            this.logger.error('Error fetching sub-admin by ID:', error);
            throw error;
        }
    }

    async getAdminById(id: string): Promise<AdminEntity | null> {
        try {
            const adminRepo = this.dataSource.getRepository(AdminEntity);

            const admin = await adminRepo.findOne({
                where: {
                    id,
                    role: Not(AdminRole.SUBADMIN),
                },
                select: [
                    'id',
                    'name',
                    'email',
                    'phone',
                    'nationality',
                    'address',
                    'dateOfBirth',
                    'gender',
                    'permissions',
                    'secondaryPhone',
                    'secondaryEmail',
                ],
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
    async getSuperAdmin(): Promise<AdminEntity | null> {
        try {
            const adminRepo = this.dataSource.getRepository(AdminEntity);

            const admin = await adminRepo.findOne({
                where: {
                    role: AdminRole.SUPERADMIN,
                },
                select: [
                    'id',
                    'name',
                    'email',
                    'phone',
                    'nationality',
                    'address',
                    'dateOfBirth',
                    'gender',
                    'role',
                    'userMarkupValue',
                    'agencyMarkupValue',
                ],
            });

            if (!admin) {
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
    ): Promise<Pick<
        AdminEntity,
        'id' | 'hashedPassword' | 'twoFactorEnabled' | 'email' | 'isBlocked' | 'blockExpireTimestamp'
    > | null> {
        try {
            const adminRepo = this.dataSource.getRepository(AdminEntity);
            const admin = await adminRepo.findOne({
                where: { email },
                select: ['id', 'hashedPassword', 'twoFactorEnabled', 'email', 'blockExpireTimestamp', 'isBlocked'],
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
    async updateMarkup(id: string, input?: UpdateAdminMarkupInput): Promise<AdminEntity | null> {
        try {
            const adminRepo = this.dataSource.getRepository(AdminEntity);

            const admin = await adminRepo.findOne({ where: { id } });
            if (!admin) {
                this.logger.warn(`Admin with ID ${id} not found for markup update`);
                return null;
            }

            if (input?.userMarkupValue !== undefined) {
                admin.userMarkupValue = input.userMarkupValue;
            }

            if (input?.agencyMarkupValue !== undefined) {
                admin.agencyMarkupValue = input.agencyMarkupValue;
            }

            await adminRepo.save(admin);

            return admin;
        } catch (error) {
            this.logger.error(`Error updating markup for admin ${id}:`, error);
            throw error;
        }
    }
    async updatePassword(id: string, newPassword: string): Promise<AdminEntity | null> {
        try {
            const adminRepo = this.dataSource.getRepository(AdminEntity);

            const admin = await adminRepo.findOne({ where: { id } });
            if (!admin) {
                this.logger.warn(`Admin with ID ${id} not found`);
                return null;
            }
            admin.hashedPassword = newPassword;

            await adminRepo.save(admin);

            return admin;
        } catch (error) {
            this.logger.error(`Error updating password for admin ${id}:`, error);
            throw error;
        }
    }

    async adminMarkup(): Promise<AdminEntity | null> {
        const adminRepo = this.dataSource.getRepository(AdminEntity);
        const admin = await adminRepo.findOne({
            where: {
                role: AdminRole.SUPERADMIN,
            },
            select: ['userMarkupValue', 'agencyMarkupValue'],
        });
        if (!admin) {
            return null;
        }
        return admin;
    }

    async updatePermissions(id: string, permissions: string[]): Promise<AdminEntity> {
        const adminRepo = this.dataSource.getRepository(AdminEntity);
        const admin = await adminRepo.findOne({ where: { id } });
        if (!admin) {
            throw new Error(`Admin with ID ${id} not found`);
        }
        admin.permissions = permissions;
        return adminRepo.save(admin);
    }

    async updateProfile(id: string, input: Partial<AdminEntity>): Promise<AdminEntity | null> {
        try {
            const adminRepo = this.dataSource.getRepository(AdminEntity);
            const admin = await adminRepo.findOne({ where: { id } });
            if (!admin) {
                this.logger.warn(`Admin with ID ${id} not found`);
                return null;
            }
            await adminRepo.update(id, input);
            return admin;
        } catch (error) {
            this.logger.error(`Error updating profile for admin ${id}:`, error);
            throw error;
        }
    }

    async deleteAdmin(id: string): Promise<boolean> {
        try {
            const adminRepo = this.dataSource.getRepository(AdminEntity);
            const result = await adminRepo.delete(id);
            const affected = result?.affected ?? 0;

            return affected > 0;
        } catch (error) {
            this.logger.error(`Error deleting admin ${id}:`, error);
            throw error;
        }
    }

    async blockAdmin(id: string, blockExpireTimestamp: number): Promise<void> {
        const adminRepo = this.dataSource.getRepository(AdminEntity);
        const admin = await adminRepo.findOne({ where: { id } });
        if (!admin) {
            throw new Error(`Admin with id ${id} not found.`);
        }
        try {
            await adminRepo.update(id, { isBlocked: true, blockExpireTimestamp });
        } catch (error) {
            this.logger.error(`Error blocking admin ${id}:`, error);
            throw error;
        }
    }

    async unblockAdmin(id: string): Promise<void> {
        try {
            const adminRepo = this.dataSource.getRepository(AdminEntity);
            await adminRepo.update(id, { isBlocked: false, blockExpireTimestamp: null });
        } catch (error) {
            this.logger.error(`Error unblocking admin ${id}:`, error);
            throw error;
        }
    }
    async checkSuperAdmin(id: string): Promise<boolean> {
        const adminRepo = this.dataSource.getRepository(AdminEntity);
        const admin = await adminRepo.findOne({ where: { id } });
        if (!admin) {
            this.logger.warn(`Admin with ID ${id} not found`);
            return false;
        }
        if (admin.role !== AdminRole.SUPERADMIN) {
            return false;
        }

        return true;
    }
}
