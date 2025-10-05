import { Injectable } from '@nestjs/common';
import { HelpSupportRepository } from '@/help-support/help-support.repository';
import { CreateHelpSupport } from '@/help-support/help-support.schema';
import { UserRole } from '@/common/enum/user.enum';
import { StatusEnum } from '@/common/enum/help-support.enum';

@Injectable()
export class HelpSupportService {
    constructor(private readonly repo: HelpSupportRepository) {}

    async createHelpAndSupport(input: CreateHelpSupport, user: any) {
        const res = await this.repo.createHelpSupport(input, user.id, user.role);

        return {
            success: true,
            message: 'Creating help support',
            helpSupport: res,
        };
    }

    async getAllHelpSupports(user: { id: string; role: UserRole }, limit: number, offset: number) {
        return this.repo.getAll(user.id, user.role, offset, limit);
    }

    async getHelpSupportById(id: string, user: { id: string; role: UserRole }) {
        const res = await this.repo.getById(id, user.id, user.role);
        return {
            success: true,
            message: 'Help support fetched successfully',
            helpSupport: res,
        };
    }

    async deleteHelpSupport(id: string, user: { id: string; role: UserRole }) {
        const deleted = await this.repo.deleteById(id, user.id, user.role);

        return {
            success: deleted,
            message: deleted ? 'Help support deleted successfully' : 'Failed to delete help support',
        };
    }

    async updateHelpSupportStatus(id: string, status: StatusEnum, user: { id: string; role: UserRole }) {
        const updated = await this.repo.updateStatus(id, status);

        return {
            success: true,
            message: 'Status updated successfully',
            result: updated,
        };
    }

}
