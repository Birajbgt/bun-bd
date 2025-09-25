import { forwardRef, Inject, Injectable, Logger, NotFoundException } from '@nestjs/common';
import axios from 'axios';
import { TtlRepository } from '@/ttl/ttl.repository';
import { CreateTtlInput, TtlOutputResponse } from '@/ttl/ttl.schema';
import { TtlUserRole } from '@/common/enum/pnr.enum';
import { UserTokenPayload } from '@/common/utils/token.util';
import { UserRole } from '@/common/enum/user.enum';
import { AgentRepository } from '@/agent/agent.repository';
import { TtlUtil } from '@/ttl/ttl.util';
import { PnrService } from '@/pnr/pnr.service';

@Injectable()
export class TtlService {
    private readonly logger = new Logger(TtlService.name);

    constructor(
        private readonly ttlRepository: TtlRepository,
        private readonly agentRepo: AgentRepository,
        @Inject(forwardRef(() => TtlUtil)) private readonly ttlUtil: TtlUtil,
        @Inject(forwardRef(() => PnrService)) private readonly pnrService: PnrService
    ) {}

    async create(input: CreateTtlInput): Promise<TtlOutputResponse> {
        try {
            const ttl = await this.ttlRepository.createTtl(input);

            if (ttl.assignedTo === TtlUserRole.USER) {
                const { agencyId, ...rest } = ttl as any;
                return {
                    success: true,
                    message: 'TTL created Successfully',
                    data: rest,
                };
            }

            return {
                success: true,
                message: 'TTL created Successfully',
                data: ttl,
            };
        } catch (error) {
            if (axios.isAxiosError(error)) {
                this.logger.error('Axios error:', error.response?.data || error.message);
            } else {
                this.logger.error('Unexpected error:', error);
            }
            throw error;
        }
    }

    async getTtlByRoleAndAgency(role?: TtlUserRole, agencyId?: string, id?: string): Promise<TtlOutputResponse> {
        try {
            const ttls = await this.ttlRepository.getTtl({ assignedTo: role, agencyId, id });
            return {
                success: true,
                message: 'TTL fetched Successfully',
                data: ttls,
            };
        } catch (error) {
            this.logger.error('Error fetching TTLs by role and agency:', error);
            throw error;
        }
    }
    async deleteTtlById(id: string): Promise<{ success: boolean; message: string }> {
        try {
            const result = await this.ttlRepository.deleteTtlById(id);

            return {
                success: !!result.success,
                message: result.message,
            };
        } catch (error) {
            this.logger.error(`Error deleting TTL by id ${id}:`, error);
            throw error;
        }
    }

    async getTtlByUserToken(user: UserTokenPayload) {
        const role = user.role;
        const userId = user.id;
        this.logger.log(`Getting TTL by userId ${userId}`);
        if (!role) {
            throw new NotFoundException('Role does not exist');
        }
        let ttlRole: TtlUserRole | undefined;

        if (role === UserRole.USER) {
            ttlRole = TtlUserRole.USER;
        } else if (role === UserRole.AGENT) {
            ttlRole = TtlUserRole.AGENCY;
        }
        if (ttlRole) {
            if (ttlRole === TtlUserRole.USER) {
                const ttls = await this.ttlRepository.getTtl({ assignedTo: ttlRole });
                return ttls;
            }
            const agencyId = await this.agentRepo.getAgentById(userId);
            const ttls = await this.ttlRepository.getTtl({ assignedTo: ttlRole, agencyId: agencyId?.agencyId });
            this.logger.log(`Getting TTL by agency ${agencyId}`);
            this.logger.log(`Getting TTL by time ${ttls}`);
            return ttls;
        }

        if (role === UserRole.AGENCY) {
            const ttls = await this.ttlRepository.getTtl({ assignedTo: ttlRole, agencyId: userId });
            return ttls;
        }
    }
    async aasignttl(user: UserTokenPayload, pnrId?: string) {
        return this.ttlUtil.assignTtl(user, this, pnrId);
    }
    async getPnrStatusById(pnrId: string) {
        const pnr = await this.pnrService.PnrDetail({ PNR_Id: pnrId });
        console.log(pnr);

        if (!pnr) throw new NotFoundException(`PNR ${pnrId} not found`);
        return pnr;
    }
}
