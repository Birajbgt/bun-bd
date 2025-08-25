import { Injectable, Logger } from '@nestjs/common';
import { CreateCommissionRequest } from '@/commission/commission.schema';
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



}
