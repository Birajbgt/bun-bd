import { Injectable, Logger } from '@nestjs/common';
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

    async getAgencyByEmail(email: string): Promise<AgencyEntity | null> {
        try {
            const agency = await this.repo.getAgencyByEmail(email);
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
}
