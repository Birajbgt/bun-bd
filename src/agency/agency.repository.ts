import { Injectable, Logger } from '@nestjs/common';
import { AgencyEntity } from '@/agency/agency.entity';
import { DataSource } from 'typeorm';
import { AgencyWithAgent, UpdateAgencyMarkupInput } from '@/agency/agency.schema';
import { AgentEntity } from '@/agent/agent.entity';
import { TtlEntity } from '@/ttl/ttl.entity';
import { WalletAction } from '@/common/enum/wallet.enum';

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

    async findAllIds(): Promise<{ id: string }[]> {
        try {
            const agencyRepo = this.dataSource.getRepository(AgencyEntity);
            return await agencyRepo.find({ select: ['id'] });
        } catch (error) {
            this.logger.error('Error fetching all agency ids:', error);
            throw error;
        }
    }

    async getAllAgencies(
        limit?: number,
        offset?: number
    ): Promise<[(AgencyEntity & { agents: AgentEntity[]; ttl: TtlEntity[]; agentCount: number })[], number]> {
        try {
            const agencyRepo = this.dataSource.getRepository(AgencyEntity);
            const agentRepo = this.dataSource.getRepository(AgentEntity);
            const ttlRepo = this.dataSource.getRepository(TtlEntity);

            const [agencies, total] = await agencyRepo.findAndCount({
                skip: offset,
                take: limit,
                order: {
                    createdAt: 'DESC',
                },
                select: [
                    'id',
                    'name',
                    'email',
                    'logoUrl',
                    'nationality',
                    'phone',
                    'contactPersonName',
                    'contactPersonNumber',
                    'secondaryPhone',
                    'secondaryEmail',
                    'createdAt',
                    'markupLimit',
                    'markupValue',
                    'licenseNumber',
                    'isBlocked',
                    'isEmailVerified',
                    'isPhoneVerified',
                    'twoFactorEnabled',
                    'blockExpireTimestamp',
                ],
            });

            const agenciesWithAgents = await Promise.all(
                agencies.map(async (agency) => {
                    const [agents, agentCount] = await agentRepo.findAndCount({
                        where: { agencyId: agency.id },
                        select: ['id', 'firstName', 'middleName', 'lastName', 'email', 'nationality', 'phone'],
                    });
                    const ttl = await ttlRepo.find({
                        where: { agencyId: agency.id },
                        select: ['id', 'assignedTo', 'timeLimit', 'agencyId', 'createdAt'],
                    });

                    return Object.assign(agency, { agents, agentCount, ttl });
                })
            );
            this.logger.log('agencies', agenciesWithAgents);

            return [agenciesWithAgents, total];
        } catch (error) {
            this.logger.error('Error fetching agencies with agents:', error);
            throw error;
        }
    }

    async getAgencyById(id: string): Promise<AgencyWithAgent | null> {
        try {
            const agencyRepo = this.dataSource.getRepository(AgencyEntity);
            const agentRepo = this.dataSource.getRepository(AgentEntity);
            const ttlRepo = this.dataSource.getRepository(TtlEntity);

            const agency = await agencyRepo.findOne({
                where: { id },
                select: [
                    'id',
                    'name',
                    'email',
                    'phone',
                    'nationality',
                    'logoUrl',
                    'contactPersonName',
                    'contactPersonNumber',
                    'address',
                    'dateOfBirth',
                    'gender',
                    'markupValue',
                    'markupLimit',
                    'licenseNumber',
                    'createdAt',
                    'permissions',
                    'secondaryPhone',
                    'secondaryEmail',
                    'walletBalance',
                ],
            });

            if (!agency) {
                this.logger.warn(`Agency not found with ID: ${id}`);
                return null;
            }

            const [agents, agentCount] = await agentRepo.findAndCount({
                where: { agencyId: agency.id },
                select: [
                    'id',
                    'firstName',
                    'middleName',
                    'lastName',
                    'email',
                    'nationality',
                    'phone',
                    'createdAt',
                    'agencyId',
                ],
            });
            const ttl = await ttlRepo.find({
                where: { agencyId: agency.id },
                select: ['id', 'assignedTo', 'timeLimit', 'agencyId', 'createdAt'],
            });
            let ttlTime: number | null = null;
            if (ttl.length > 0) {
                const latestTTL = ttl.reduce((prev, curr) =>
                    Number(curr.createdAt) > Number(prev.createdAt) ? curr : prev
                );
                ttlTime = Number(latestTTL.timeLimit);
            }

            const agencyWithAgent = new AgencyWithAgent();
            Object.assign(agencyWithAgent, agency);
            agencyWithAgent.agents = agents;
            agencyWithAgent.agentCount = agentCount;
            agencyWithAgent.ttlTime = ttlTime;

            return agencyWithAgent;
        } catch (error) {
            this.logger.error('Error fetching agency by ID:', error);
            throw error;
        }
    }

    async getAgencyIdAndHashedPasswordByEmail(
        email: string
    ): Promise<Pick<
        AgencyEntity,
        'id' | 'hashedPassword' | 'twoFactorEnabled' | 'email' | 'isBlocked' | 'blockExpireTimestamp'
    > | null> {
        try {
            const agencyRepo = this.dataSource.getRepository(AgencyEntity);
            const agency = await agencyRepo.findOne({
                where: { email },
                select: ['id', 'hashedPassword', 'twoFactorEnabled', 'email', 'isBlocked', 'blockExpireTimestamp'],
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

    async updateTwoFactorStatus(id: string, enable: boolean): Promise<void> {
        try {
            const agencyRepo = this.dataSource.getRepository(AgencyEntity);
            await agencyRepo.update(id, { twoFactorEnabled: enable });
        } catch (error) {
            this.logger.error(`Error updating 2FA status for agency ${id}:`, error);
            throw error;
        }
    }

    async updateMarkup(id: string, input: UpdateAgencyMarkupInput): Promise<AgencyEntity | null> {
        try {
            const agencyRepo = this.dataSource.getRepository(AgencyEntity);
            this.logger.log('id', id);
            const agency = await agencyRepo.findOne({ where: { id } });
            if (!agency) {
                this.logger.warn(`Agency with ID ${id} not found for markup update`);
                return null;
            }
            if (input.MarkupValue !== undefined) {
                agency.markupValue = input.MarkupValue;
            }
            await agencyRepo.save(agency);
            return agency;
        } catch (error) {
            this.logger.error(`Error updating markup for agency ${id}:`, error);
            throw error;
        }
    }

    async updateMarkupLimit(id: string, limit: number): Promise<AgencyEntity | null> {
        try {
            const agencyRepo = this.dataSource.getRepository(AgencyEntity);
            const agency = await agencyRepo.findOne({ where: { id } });
            if (!agency) {
                this.logger.warn(`Agency with ID ${id} not found for markup update`);
                return null;
            }
            if (limit !== undefined) {
                agency.markupLimit = limit;
            }
            await agencyRepo.save(agency);
            return agency;
        } catch (error) {
            this.logger.error(`Error updating markup for agency ${id}:`, error);
            throw error;
        }
    }
    async findAgencyByAgent(id: string): Promise<AgencyEntity | null> {
        const agent = await this.dataSource.getRepository(AgentEntity).findOne({ where: { id } });

        if (!agent?.agencyId) return null;

        return this.dataSource.getRepository(AgencyEntity).findOne({ where: { id: agent.agencyId } });
    }

    async updatePassword(id: string, newPassword: string): Promise<AgencyEntity | null> {
        try {
            const agencyRepo = this.dataSource.getRepository(AgencyEntity);

            const agency = await agencyRepo.findOne({ where: { id } });
            if (!agency) {
                this.logger.warn(`Agency with ID ${id} not found`);
                return null;
            }
            agency.hashedPassword = newPassword;

            await agencyRepo.save(agency);

            return agency;
        } catch (error) {
            this.logger.error(`Error updating password for admin ${id}:`, error);
            throw error;
        }
    }

    async updatePermissions(id: string, permissions: string[]): Promise<AgencyEntity> {
        const agencyRepo = this.dataSource.getRepository(AgencyEntity);
        const agency = await agencyRepo.findOne({ where: { id } });
        if (!agency) {
            throw new Error(`Agency with ID ${id} not found`);
        }
        agency.permissions = permissions;
        return agencyRepo.save(agency);
    }

    async updateProfile(id: string, input: Partial<AgencyEntity>): Promise<AgencyEntity | null> {
        try {
            const agencyRepo = this.dataSource.getRepository(AgencyEntity);
            const agency = await agencyRepo.findOne({ where: { id } });
            if (!agency) {
                this.logger.warn(`Agency with ID ${id} not found`);
                return null;
            }
            await agencyRepo.update(id, input);
            return agency;
        } catch (error) {
            this.logger.error(`Error updating profile for agency ${id}:`, error);
            throw error;
        }
    }

    async deleteAgency(id: string): Promise<boolean> {
        try {
            const agencyRepo = this.dataSource.getRepository(AgencyEntity);
            const result = await agencyRepo.delete(id);
            const affected = result?.affected ?? 0;

            return affected > 0;
        } catch (error) {
            this.logger.error(`Error deleting agency ${id}:`, error);
            throw error;
        }
    }

    async blockAgency(id: string, blockExpireTimestamp: number): Promise<void> {
        const agencyRepo = this.dataSource.getRepository(AgencyEntity);
        const agency = await agencyRepo.findOne({ where: { id } });
        if (!agency) {
            throw new Error(`Agency with id ${id} not found.`);
        }
        try {
            await agencyRepo.update(id, { isBlocked: true, blockExpireTimestamp });
        } catch (error) {
            this.logger.error(`Error blocking agency ${id}:`, error);
            throw error;
        }
    }

    async unblockAgency(id: string): Promise<void> {
        try {
            const agencyRepo = this.dataSource.getRepository(AgencyEntity);
            await agencyRepo.update(id, { isBlocked: false, blockExpireTimestamp: null });
        } catch (error) {
            this.logger.error(`Error unblocking agency ${id}:`, error);
            throw error;
        }
    }

    async updateBalance(id: string, amount: number, action: WalletAction): Promise<AgencyEntity> {
        if (amount <= 0) {
            throw new Error('Amount must be greater than 0');
        }

        const agencyRepo = this.dataSource.getRepository(AgencyEntity);

        if (action === WalletAction.SUB) {
            const agency = await agencyRepo.findOne({ where: { id } });
            if (!agency) throw new Error('Agency not found');
            if (agency.walletBalance < amount) {
                throw new Error('Insufficient wallet balance');
            }
        }

        await agencyRepo.increment({ id }, 'walletBalance', action === WalletAction.ADD ? amount : -amount);

        const updatedAgency = await agencyRepo.findOne({ where: { id } });
        if (!updatedAgency) {
            throw new Error('Agency not found after update');
        }

        return updatedAgency;
    }
}
