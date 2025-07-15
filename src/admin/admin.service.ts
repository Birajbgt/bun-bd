import { plainToInstance } from 'class-transformer';
import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { AdminEntity } from '@/admin/admin.entity';
import { CreateSubAdminRequest } from '@/admin/admin.schema';
import { AdminRole } from '@/common/enum/admin.enum';
import { BcryptUtil } from '@/common/utils/bcrypt.util';
import { AdminRepository } from '@/admin/admin.repository';

@Injectable()
export class AdminService {
    private readonly logger = new Logger(AdminService.name);

    constructor(
        private readonly repo: AdminRepository,
        private readonly bcryptUtil: BcryptUtil
    ) {}

    async createSubAdmin(input: CreateSubAdminRequest): Promise<string> {
        try {
            const hashedPassword = await this.bcryptUtil.hashPassword(input.password);
            const admin: AdminEntity = plainToInstance(AdminEntity, {
                ...input,
                hashedPassword,
                role: AdminRole.SUBADMIN,
            });
            return await this.repo.createSubAdmin(admin);
        } catch (error) {
            this.logger.error('Error creating sub-admin:', error);
            throw new InternalServerErrorException('Failed to create sub-admin');
        }
    }

    async getAdminByEmail(email: string): Promise<AdminEntity | null> {
        try {
            const admin = await this.repo.getAdminByEmail(email);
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
}
