import { Injectable, Logger } from '@nestjs/common';
import { CreateCommissionRequest, UpdateCommissionRequest } from '@/commission/commission.schema';
import { Commission } from '@/commission/commission.entity';
import { CommissionRepository } from '@/commission/commission.repository';

@Injectable()
export class CommissionService {
    private logger = new Logger(CommissionService.name);
    constructor(private readonly repo: CommissionRepository) {}
    async createCommission(input: CreateCommissionRequest): Promise<Commission> {
        try {
            return await this.repo.createCommission(input);
        } catch (error) {
            this.logger.error(error);
            throw error;
        }
    }

    async getById(id: string): Promise<Commission | null> {
        try {
            return await this.repo.getById(id);
        } catch (error) {
            this.logger.error(error);
            throw error;
        }
    }

    async getAll(limit: number, offset: number): Promise<{ commissions: Commission[]; total: number }> {
        try {
            return await this.repo.getAll(limit, offset);
        } catch (error) {
            this.logger.error(error);
            throw error;
        }
    }

    async updateCommission(id: string, updateData: Partial<Omit<UpdateCommissionRequest, 'id'>>) {
        this.logger.debug('Updating commission', { id, ...updateData });
        try {
            return await this.repo.updateCommission(id, updateData);
        } catch (error) {
            this.logger.error(error);
            throw error;
        }
    }
}
