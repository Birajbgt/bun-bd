import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { AgencyEntity } from '@/agency/agency.entity';

@Injectable()
export class AgencyService {
    constructor(private readonly dataSource: DataSource) {}

    async getAgencyById(id: string): Promise<AgencyEntity> {
        const agencyRepo = this.dataSource.getRepository(AgencyEntity);
        const agency = await agencyRepo.findOneBy({
            id: id,
        });

        if (!agency) {
            throw new Error('Agency not found');
        }

        return agency;
    }

    async getAgencyByEmail(email: string): Promise<AgencyEntity> {
        const agencyRepo = this.dataSource.getRepository(AgencyEntity);
        const agency = await agencyRepo.findOneBy({
            email,
        });

        if (!agency) {
            throw new Error('Agency not found');
        }

        return agency;
    }
}
