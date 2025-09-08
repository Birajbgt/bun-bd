import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';
import { TtlRepository } from '@/ttl/ttl.repository';
import { CreateTtlInput, TtlOutput } from '@/ttl/ttl.schema';
import { TtlUserRole } from '@/common/enum/pnr.enum';

@Injectable()
export class TtlService {
    private readonly logger = new Logger(TtlService.name);

    constructor(private readonly ttlRepository: TtlRepository) {}

    async create(input: CreateTtlInput): Promise<TtlOutput> {
        try {
            const ttl = await this.ttlRepository.createTtl(input);

            // Remove agencyId from output if role is USER
            if (ttl.assignedTo === TtlUserRole.USER) {
                const { agencyId, ...rest } = ttl as any;
                return rest;
            }

            return ttl;
        } catch (error) {
            if (axios.isAxiosError(error)) {
                this.logger.error('Axios error:', error.response?.data || error.message);
            } else {
                this.logger.error('Unexpected error:', error);
            }
            throw error;
        }
    }

    async getTtlByRoleAndAgency(role?: TtlUserRole, agencyId?: string, id?: string) {
        try {
            const ttls = await this.ttlRepository.getTtl({ assignedTo: role, agencyId, id });
            return ttls;
        } catch (error) {
            this.logger.error('Error fetching TTLs by role and agency:', error);
            throw error;
        }
    }
    async deleteTtlById(id: string): Promise<{ success: boolean; message: string }> {
        try {
            const result = await this.ttlRepository.deleteTtlById(id);

            // Just ensure the returned success is boolean
            return {
                success: !!result.success,
                message: result.message,
            };
        } catch (error) {
            this.logger.error(`Error deleting TTL by id ${id}:`, error);
            throw error;
        }
    }
}
