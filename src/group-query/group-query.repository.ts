import { Injectable, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { GroupQueryInput, GroupQueryListOutput } from '@/group-query/group-query.schema';
import { GroupQuery } from '@/group-query/group-query.entity';
import { AgentEntity } from '@/agent/agent.entity';

@Injectable()
export class GroupQueryRepository {
    private readonly logger = new Logger(GroupQueryRepository.name);
    constructor(private readonly dataSource: DataSource) {}
    private async getAgentIdsByAgency(agencyId: string): Promise<string[]> {
        const agents = await this.dataSource.getRepository(AgentEntity).find({
            where: { agencyId },
            select: ['id'],
        });

        return agents.map((a) => a.id);
    }

    async createGroupQuery(input: GroupQueryInput, user: any) {
        const groupRepo = this.dataSource.getRepository(GroupQuery);

        const group = await groupRepo.save(
            groupRepo.create({
                name: input.name,
                email: input.email,
                contactNumber: input.contactNumber,
                startingDate: input.startingDate,
                endingDate: input.endingDate,
                country: input.country,
                city: input.city,
                airline: input.airline,
                numberOfPassengers: input.numberOfPassengers,
                specialRequest: input.specialRequest,
                createdBy: user.id,
                createdByRole: user.role,
            })
        );

        return { ...group };
    }
    async getTripDestinationsByGroupId(groupId: string): Promise<GroupQuery | null> {
        const qb = this.dataSource
            .getRepository(GroupQuery)
            .createQueryBuilder('gq')
            .where('gq.id = :groupId', { groupId });

        return await qb.getOne();
    }

    async getAllGroupQueries(limit: number, offset: number): Promise<GroupQueryListOutput> {
        const qb = this.dataSource
            .getRepository(GroupQuery)
            .createQueryBuilder('gq')
            .orderBy('gq.createdAt', 'DESC')
            .take(limit)
            .skip(offset);

        const [items, total] = await qb.getManyAndCount();

        return {
            items: items.length > 0 ? items : null,
            total,
        };
    }

    async getGroupQueryByUserId(userId: string, limit: number, offset: number): Promise<GroupQueryListOutput> {
        const qb = this.dataSource
            .getRepository(GroupQuery)
            .createQueryBuilder('gq')
            .where('gq.createdBy = :userId', { userId })
            .take(limit)
            .skip(offset);

        const [items, total] = await qb.getManyAndCount();

        return {
            items: items.length > 0 ? items : null,
            total,
        };
    }
    async getGroupQueriesByAgency(agencyId: string, limit: number, offset: number): Promise<GroupQueryListOutput> {
        const qb = this.dataSource
            .getRepository(GroupQuery)
            .createQueryBuilder('gq')
            .where('gq.createdBy = :agencyId', { agencyId })
            .take(limit)
            .skip(offset);

        const agentIds = await this.getAgentIdsByAgency(agencyId);

        if (agentIds.length > 0) {
            qb.orWhere('gq.createdBy IN (:...agentIds)', { agentIds });
        }

        const [items, total] = await qb.getManyAndCount();

        return {
            items: items.length > 0 ? items : null,
            total,
        };
    }
}
