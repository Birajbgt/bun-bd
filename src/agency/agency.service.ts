import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { AgencyEntity } from '@/agency/agency.entity';
import {
    AgencyWithAgent,
    CreateAgencyRequest,
    UpdateAgencyMarkupInput,
    UpdateAgencyMarkupLimitInput,
    UpdateAgencyProfileInput,
} from '@/agency/agency.schema';
import { AgencyRepository } from '@/agency/agency.repository';
import { BcryptUtil } from '@/common/utils/bcrypt.util';
import { plainToInstance } from 'class-transformer';
import { AdminRepository } from '@/admin/admin.repository';
import { CacheUtil } from '@/common/utils/cache.utils';
import { assignDefaultPermissions } from '@/common/utils/permission.util';
import { UserRole } from '@/common/enum/user.enum';
import { QueryFailedError } from 'typeorm';
import { UpdatePermissionsInput } from '@/admin/admin.schema';
import { WalletAction } from '@/common/enum/wallet.enum';

@Injectable()
export class AgencyService {
    private readonly logger = new Logger(AgencyService.name);

    constructor(
        private readonly repo: AgencyRepository,
        private readonly bcryptUtil: BcryptUtil,
        private readonly adminRepo: AdminRepository,
        private readonly cacheUtil: CacheUtil
    ) {}

    async createAgency(input: CreateAgencyRequest): Promise<string> {
        try {
            const hashedPassword = await this.bcryptUtil.hashPassword(input.password);
            const defaultPermissions = assignDefaultPermissions(UserRole.AGENCY);
            const agency = plainToInstance(AgencyEntity, {
                ...input,
                hashedPassword,
                permission: defaultPermissions,
            });
            return await this.repo.createAgency(agency);
        } catch (error) {
            if (error instanceof QueryFailedError) {
                if ((error as any).code === '23505') {
                    const detail = (error as any).detail as string;
                    const match = detail.match(/\(([^)]+)\)=\(([^)]+)\)/);
                    const field = match?.[1] || 'value';
                    const value = match?.[2] || '';
                    throw new Error(`Agency with ${field} (${value}) already exists`);
                }
            }
            throw error;
        }
    }

    async getAllAgencies(limit: number, offset: number): Promise<{ agency: any; total: number }> {
        try {
            const [agencies, total] = await this.repo.getAllAgencies(limit, offset);
            return { agency: agencies, total };
        } catch (error) {
            this.logger.error('Error fetching agencies:', error);
            throw new InternalServerErrorException('Failed to retrieve agencies');
        }
    }

    async getAgencyById(id: string): Promise<AgencyWithAgent | null> {
        try {
            const agency = await this.repo.getAgencyById(id);
            if (!agency) {
                this.logger.error('Agency not found');
                return null;
            }
            return agency;
        } catch (error) {
            this.logger.error('Error fetching agency by ID:', error);
            throw new InternalServerErrorException('Failed to retrieve agency');
        }
    }

    async getAgencyIdAndHashedPasswordByEmail(
        email: string
    ): Promise<Pick<
        AgencyEntity,
        'id' | 'hashedPassword' | 'twoFactorEnabled' | 'email' | 'isBlocked' | 'blockExpireTimestamp'
    > | null> {
        try {
            const agency = await this.repo.getAgencyIdAndHashedPasswordByEmail(email);
            if (!agency) {
                this.logger.error('Agency Not found for email: ' + email + '');
                return null;
            }
            return agency;
        } catch (error) {
            this.logger.error('Error fetching agency by email:', error);
            throw error;
        }
    }

    async updateTwoFactorStatus(id: string, enable: boolean): Promise<void> {
        try {
            await this.repo.updateTwoFactorStatus(id, enable);
        } catch (error) {
            this.logger.error(`Error updating 2FA status for agency ${id}:`, error);
            throw new InternalServerErrorException('Failed to update 2FA status');
        }
    }

    async updateAgencyMarkup(id: string, input: UpdateAgencyMarkupInput): Promise<AgencyEntity | null> {
        const agency = await this.repo.getAgencyById(id);
        if (!agency) {
            throw new InternalServerErrorException('agency not found');
        }

        if (agency.markupLimit === undefined || agency.markupLimit === null) {
            throw new InternalServerErrorException('Agency MarkupLimit not set');
        }
        // Check that the new markup does not exceed the limit
        if (input.MarkupValue !== undefined && input.MarkupValue > agency.markupLimit) {
            throw new InternalServerErrorException(
                `Markup value (${input.MarkupValue}) exceeds agency limit (${agency.markupLimit})`
            );
        }
        await this.cacheUtil.clearBfmCache();
        return await this.repo.updateMarkup(id, input);
    }

    async updateAgencyMarkupLimit(adminId: string, input: UpdateAgencyMarkupLimitInput): Promise<AgencyEntity | null> {
        const admin = await this.adminRepo.getAdminById(adminId);
        if (!admin) {
            throw new InternalServerErrorException('admin not found');
        }
        const agency = await this.repo.getAgencyById(input.agencyId);
        if (!agency) {
            throw new InternalServerErrorException('agency not found');
        }

        return await this.repo.updateMarkupLimit(input.agencyId, input.MarkupValue);
    }

    async findAllIds(): Promise<{ id: string }[]> {
        try {
            return await this.repo.findAllIds();
        } catch (error) {
            this.logger.error('Error fetching all agency ids:', error);
            throw new InternalServerErrorException('Failed to retrieve all agency ids');
        }
    }

    async updateAgencyPassword(userId: string, hashedPassword: string): Promise<void> {
        await this.repo.updatePassword(userId, hashedPassword);
    }

    async updateAgencyProfile(id: string, input: UpdateAgencyProfileInput): Promise<AgencyEntity | null> {
        try {
            const mappedInput: Partial<AgencyEntity> = {
                ...input,
                logoUrl: input.logo,
            };

            delete (mappedInput as any).logo;
            return await this.repo.updateProfile(id, mappedInput);
        } catch (error) {
            this.logger.error(`Error updating profile for agency ${id}:`, error);
            throw new InternalServerErrorException('Failed to update profile');
        }
    }

    async deleteMyProfile(id: string): Promise<boolean> {
        try {
            return await this.repo.deleteAgency(id);
        } catch (error) {
            this.logger.error(`Error deleting agency ${id}:`, error);
            throw new InternalServerErrorException('Failed to delete profile');
        }
    }

    async blockAgency(id: string, blockExpireTimestamp: number): Promise<void> {
        try {
            await this.repo.blockAgency(id, blockExpireTimestamp);
        } catch (error) {
            this.logger.error(`Error blocking agency ${id}:`, error);
            throw new InternalServerErrorException('Failed to block agency');
        }
    }

    async unblockAgency(id: string): Promise<void> {
        try {
            await this.repo.unblockAgency(id);
        } catch (error) {
            this.logger.error(`Error unblocking agency ${id}:`, error);
            throw new InternalServerErrorException('Failed to unblock agency');
        }
    }

    async updateAgencyPermission(input: UpdatePermissionsInput): Promise<AgencyEntity | null> {
        return await this.repo.updatePermissions(input.id, input.permission ?? []);
    }

    async updateWalletBalance(userId: string, amount: number, action: WalletAction) {
        return await this.repo.updateBalance(userId, amount, action);
    }

    async findAgencyByAgent(agentId: string): Promise<AgencyEntity | null> {
        return this.repo.findAgencyByAgent(agentId);
    }
}
