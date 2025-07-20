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

    async getAllAgencies(limit: number, offset: number): Promise<[agencies: AgencyEntity[], total: number]> {
        try {
            const agencyRepo = this.dataSource.getRepository(AgencyEntity);
            return await agencyRepo.findAndCount({
                skip: offset,
                take: limit,
                select: ['id', 'name', 'email', 'nationality', 'phone'],
            });
        } catch (error) {
            this.logger.error('Error fetching agencies:', error);
            throw error;
        }
    }

    async getAgencyById(id: string): Promise<AgencyEntity | null> {
        try {
            const agencyRepo = this.dataSource.getRepository(AgencyEntity);
            const agency = await agencyRepo.findOne({
                where: {
                    id,
                },
                select: ['id', 'name', 'email', 'phone', 'nationality', 'address', 'dateOfBirth', 'gender'],
            });

            if (!agency) {
                this.logger.warn(`Agency not found with ID: ${id}`);
                return null;
            }

            return agency;
        } catch (error) {
            this.logger.error('Error fetching agency by ID:', error);
            throw error;
        }
    }

    async getAgencyIdAndHashedPasswordByEmail(
        email: string
    ): Promise<Pick<AgencyEntity, 'id' | 'hashedPassword'> | null> {
        try {
            const agencyRepo = this.dataSource.getRepository(AgencyEntity);
            const agency = await agencyRepo.findOne({
                where: { email },
                select: ['id', 'hashedPassword'],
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
