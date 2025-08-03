import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { AgencyEntity } from '@/agency/agency.entity';
import { CreateAgencyRequest } from '@/agency/agency.schema';
import { AgencyRepository } from '@/agency/agency.repository';
import { BcryptUtil } from '@/common/utils/bcrypt.util';
import { plainToInstance } from 'class-transformer';

@Injectable()
export class AgencyService {
    private readonly logger = new Logger(AgencyService.name);

    constructor(
        private readonly repo: AgencyRepository,
        private readonly bcryptUtil: BcryptUtil
    ) {}

    async createAgency(input: CreateAgencyRequest): Promise<string> {
        try {
            const hashedPassword = await this.bcryptUtil.hashPassword(input.password);
            const agency = plainToInstance(AgencyEntity, {
                ...input,
                hashedPassword,
            });
            return await this.repo.createAgency(agency);
        } catch (error) {
            this.logger.error('Error creating agency:', error);
            throw error;
        }
    }

    async getAllAgencies(limit: number, offset: number): Promise<{ admins: AgencyEntity[]; total: number }> {
        try {
            const [agencies, total] = await this.repo.getAllAgencies(limit, offset);
            return { admins: agencies, total };
        } catch (error) {
            this.logger.error('Error fetching agencies:', error);
            throw new InternalServerErrorException('Failed to retrieve agencies');
        }
    }

    async getAgencyById(id: string): Promise<AgencyEntity | null> {
        try {
            const admin = await this.repo.getAgencyById(id);
            if (!admin) {
                this.logger.error('Agency not found');
                return null;
            }
            return admin;
        } catch (error) {
            this.logger.error('Error fetching agency by ID:', error);
            throw new InternalServerErrorException('Failed to retrieve agency');
        }
    }

    async getAgencyIdAndHashedPasswordByEmail(
        email: string
    ): Promise<Pick<AgencyEntity, 'id' | 'hashedPassword' | 'twoFactorEnabled' | 'email'> | null> {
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
}
