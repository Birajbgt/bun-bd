import { Injectable, Logger } from '@nestjs/common';
import { AgencyEntity } from '@/agency/agency.entity';
import { DataSource } from 'typeorm';

@Injectable()
export class AgencyRepository {
    private readonly logger = new Logger(AgencyRepository.name);

    constructor(private readonly dataSource: DataSource) {}

    async createAgency(input: AgencyEntity): Promise<string> {
        try {
            const agencyRepo = this.dataSource.getRepository(AgencyEntity);
            const agency = agencyRepo.create(input);
            await agencyRepo.save(agency);
            return agency.id;
        } catch (error) {
            this.logger.error('Error creating agency:', error);
            throw error;
        }
    }

    async getAgencyByEmail(email: string): Promise<AgencyEntity | null> {
        try {
            const agencyRepo = this.dataSource.getRepository(AgencyEntity);
            const agency = await agencyRepo.findOneBy({
                email,
            });
            if (!agency) {
                this.logger.error('Agency not found with email: ' + email);
                return null;
            }
            return agency;
        } catch (error) {
            this.logger.error('Error fetching agency by email:', error);
            throw error;
        }
    }
}
