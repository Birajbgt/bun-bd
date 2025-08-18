import { Injectable, Logger } from '@nestjs/common';
import { AdminRepository } from '@/admin/admin.repository';
import { AgencyRepository } from '@/agency/agency.repository';

@Injectable()
export class MarkupUtil {
    private readonly logger = new Logger(MarkupUtil.name);
    constructor(
        private readonly adminRepo: AdminRepository,
        private readonly agencyRepo: AgencyRepository
    ) {}
    async getSuperAdmin() {
        return await this.adminRepo.getAdmin();
    }

    async checkUser(input: any) {
        if (!input || input.role === 'USER') {
            this.logger.log('User',input);
            return await this.getUserMarkup();
        }
        if (input.role === 'AGENT') {
            this.logger.log('Agent');
            const agency = await this.agencyRepo.getAgencyById(input.agencyId);
            return await this.getAgentMarkup(input);
        }
    }

    async getUserMarkup() {
        const admin = await this.getSuperAdmin();
        if (!admin) {
            this.logger.error('Admin not found');
            return null;
        }
        return { adminMarkup: admin.userMarkupValue };
    }
    async getAgentMarkup(input) {
        const agency = await this.agencyRepo.getAgencyById(input.agencyId);
        if (!agency) {
            this.logger.error('Agency not found');
            return null;
        }
        const admin = await this.getSuperAdmin();
        if (!admin) {
            this.logger.error('Admin not found');
            return null;
        }
        return { adminMarkup: admin.agencyMarkupValue, agencyMarkup: agency.MarkupValue };
    }
}
