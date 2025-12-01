import { plainToInstance } from 'class-transformer';
import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { AdminEntity } from '@/admin/admin.entity';
import {
    AdminMarkup,
    CreateSubAdminRequest,
    UpdateAdminMarkupInput,
    UpdateAdminPermissionsInput,
    UpdateAdminProfileInput,
} from '@/admin/admin.schema';
import { AdminRole } from '@/common/enum/admin.enum';
import { BcryptUtil } from '@/common/utils/bcrypt.util';
import { AdminRepository } from '@/admin/admin.repository';
import { CacheUtil } from '@/common/utils/cache.utils';
import { assignDefaultPermissions } from '@/common/utils/permission.util';
import { UserRole } from '@/common/enum/user.enum';
import { QueryFailedError } from 'typeorm';

@Injectable()
export class AdminService {
    private readonly logger = new Logger(AdminService.name);

    constructor(
        private readonly repo: AdminRepository,
        private readonly bcryptUtil: BcryptUtil,
        private readonly CacheUtil: CacheUtil
    ) {}

    async createSubAdmin(input: CreateSubAdminRequest): Promise<string> {
        try {
            const hashedPassword = await this.bcryptUtil.hashPassword(input.password);
            const defaultPermissions = assignDefaultPermissions(UserRole.ADMIN);

            const admin: AdminEntity = plainToInstance(AdminEntity, {
                ...input,
                hashedPassword,
                role: AdminRole.SUBADMIN,
                permissions: input.permission ?? defaultPermissions,
            });
            return await this.repo.createSubAdmin(admin);
        } catch (error) {
            if (error instanceof QueryFailedError) {
                if ((error as any).code === '23505') {
                    const detail = (error as any).detail as string;
                    const match = detail.match(/\(([^)]+)\)=\(([^)]+)\)/);
                    const field = match?.[1] || 'value';
                    const value = match?.[2] || '';
                    throw new Error(`Admin with ${field} (${value}) already exists`);
                }
            }
            throw error;
        }
    }

    async getAllSubAdmins(limit: number, offset: number): Promise<{ admins: AdminEntity[]; total: number }> {
        try {
            const [admins, total] = await this.repo.getAllSubAdmins(limit, offset);
            return { admins, total };
        } catch (error) {
            this.logger.error('Error fetching sub-admins:', error);
            throw new InternalServerErrorException('Failed to retrieve sub-admins');
        }
    }

    async getSubAdminById(id: string): Promise<AdminEntity | null> {
        try {
            const admin = await this.repo.getSubAdminById(id);
            if (!admin) {
                this.logger.error('Sub-admin not found');
                return null;
            }
            return admin;
        } catch (error) {
            this.logger.error('Error fetching sub-admin by ID:', error);
            throw new InternalServerErrorException('Failed to retrieve sub-admin');
        }
    }

    async getAdminById(id: string): Promise<AdminEntity | null> {
        try {
            const admin = await this.repo.getAllAdminById(id);
            if (!admin) {
                this.logger.error('Sub-admin not found');
                return null;
            }
            return admin;
        } catch (error) {
            this.logger.error('Error fetching sub-admin by ID:', error);
            throw new InternalServerErrorException('Failed to retrieve sub-admin');
        }
    }

    async getAdminIdAndHashedPasswordByEmail(
        email: string
    ): Promise<Pick<
        AdminEntity,
        'id' | 'hashedPassword' | 'twoFactorEnabled' | 'email' | 'isBlocked' | 'blockExpireTimestamp'
    > | null> {
        try {
            const admin = await this.repo.getAdminIdAndHashedPasswordByEmail(email);
            if (!admin) {
                this.logger.error('Admin not found');
                return null;
            }
            return admin;
        } catch (error) {
            this.logger.error('Error fetching admin by email:', error);
            throw new InternalServerErrorException('Failed to retrieve admin');
        }
    }

    async updateTwoFactorStatus(id: string, enable: boolean): Promise<void> {
        try {
            await this.repo.updateTwoFactorStatus(id, enable);
        } catch (error) {
            this.logger.error(`Error updating 2FA status for admin ${id}:`, error);
            throw new InternalServerErrorException('Failed to update 2FA status');
        }
    }
    async getSuperAdmin(): Promise<AdminEntity | null> {
        try {
            const admin = await this.repo.getSuperAdmin();

            if (!admin) {
                this.logger.error('Super-admin not found');
                return null;
            }

            return admin;
        } catch (error) {
            this.logger.error('Error fetching super-admin:', error);
            throw new InternalServerErrorException('Failed to retrieve super-admin');
        }
    }
    async updateMarkup(id: string, input: UpdateAdminMarkupInput): Promise<AdminEntity | null> {
        const admin = await this.repo.getAdminById(id);
        console.log(admin);
        if (!admin) {
            throw new InternalServerErrorException('admin not found');
        }

        if (input.userMarkupValue !== undefined) {
            admin.userMarkupValue = input.userMarkupValue;
        }

        if (input.agencyMarkupValue !== undefined) {
            admin.agencyMarkupValue = input.agencyMarkupValue;
        }

        const update = await this.repo.updateMarkup(id, input);
        await this.CacheUtil.clearBfmCache();
        return update;
    }

    async updatePermission(input: UpdateAdminPermissionsInput): Promise<AdminEntity | null> {
        const admin = await this.repo.getAdminById(input.id);
        console.log(admin);
        if (!admin) {
            throw new InternalServerErrorException('admin not found');
        }
        const update = await this.repo.updatePermissions(input.id, input.permission ?? []);
        await this.CacheUtil.clearBfmCache();
        return update;
    }

    async findAllIds(): Promise<{ id: string }[]> {
        try {
            return await this.repo.findAllIds();
        } catch (error) {
            this.logger.error('Error fetching all admin ids:', error);
            throw new InternalServerErrorException('Failed to retrieve all admin ids');
        }
    }

    async updateAdminPassword(userId: string, hashedPassword: string): Promise<void> {
        await this.repo.updatePassword(userId, hashedPassword);
    }

    async adminMarkup(): Promise<AdminMarkup | null> {
        const admin = await this.repo.adminMarkup();

        if (!admin) return null;
        return {
            userMarkupValue: admin.userMarkupValue,
            agencyMarkupValue: admin.agencyMarkupValue,
        };
    }

    async updateAdminProfile(id: string, input: UpdateAdminProfileInput): Promise<AdminEntity | null> {
        try {
            return await this.repo.updateProfile(id, input);
        } catch (error) {
            this.logger.error(`Error updating profile for admin ${id}:`, error);
            throw new InternalServerErrorException('Failed to update profile');
        }
    }

    async deleteMyProfile(id: string): Promise<boolean> {
        try {
            return await this.repo.deleteAdmin(id);
        } catch (error) {
            this.logger.error(`Error deleting admin ${id}:`, error);
            throw new InternalServerErrorException('Failed to delete profile');
        }
    }

    async blockAdmin(id: string, blockExpireTimestamp: number): Promise<void> {
        try {
            await this.repo.blockAdmin(id, blockExpireTimestamp);
        } catch (error) {
            this.logger.error(`Error blocking admin ${id}:`, error);
            throw new InternalServerErrorException('Failed to block admin');
        }
    }

    async unblockAdmin(id: string): Promise<void> {
        try {
            await this.repo.unblockAdmin(id);
        } catch (error) {
            this.logger.error(`Error unblocking admin ${id}:`, error);
            throw new InternalServerErrorException('Failed to unblock admin');
        }
    }
    async checkSuperadmin(id: string): Promise<boolean> {
        return this.repo.checkSuperAdmin(id);
    }
}
