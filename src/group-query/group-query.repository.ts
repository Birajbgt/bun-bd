import { Injectable, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { GroupQueryInput } from '@/group-query/group-query.schema';
import { GroupQuery } from '@/group-query/group-query.entity';
import { GroupTripDestination } from '@/group-query/group-trip.entity';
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
        const tripRepo = this.dataSource.getRepository(GroupTripDestination);

        const group = await groupRepo.save(
            groupRepo.create({
                name: input.name,
                email: input.email,
                contactNumber: input.contactNumber,
                airline: input.airline,
                numberOfPassengers: input.numberOfPassengers,
                specialRequest: input.specialRequest,
                createdBy: user.id,
                createdByRole: user.role,
            })
        );

        const trips = input.tripDestination.map((td) =>
            tripRepo.create({
                country: td.country,
                city: td.city,
                startingDate: td.startingDate,
                endingDate: td.endingDate,
                groupId: group.id,
            })
        );

        await tripRepo.save(trips);

        return { ...group, tripDestinations: trips };
    }
    async getTripDestinationsByGroupId(groupId: string) {
        const qb = this.dataSource
            .getRepository(GroupQuery)
            .createQueryBuilder('gq')
            .leftJoinAndMapMany('gq.tripDestinations', GroupTripDestination, 'td', 'td.groupId = gq.id')
            .where('gq.id = :groupId', { groupId });

        return await qb.getOne();
    }

    async getAllGroupQueries(limit = 10, offset = 0) {
        const qb = this.dataSource
            .getRepository(GroupQuery)
            .createQueryBuilder('gq')
            .leftJoinAndMapMany('gq.tripDestinations', GroupTripDestination, 'td', 'td.groupId = gq.id')
            .orderBy('gq.createdAt', 'DESC')
            .take(limit)
            .skip(offset);

        return await qb.getMany();
    }
    async getGroupQueryByUserId(userId: string) {
        const qb = this.dataSource
            .getRepository(GroupQuery)
            .createQueryBuilder('gq')
            .leftJoinAndMapMany('gq.tripDestinations', GroupTripDestination, 'td', 'td.groupId = gq.id')
            .where('gq.createdBy = :userId', { userId });

        return await qb.getOne();
    }
    async getGroupQueriesByAgency(agencyId: string) {
        const qb = this.dataSource
            .getRepository(GroupQuery)
            .createQueryBuilder('gq')
            .leftJoinAndMapMany('gq.tripDestinations', GroupTripDestination, 'td', 'td.groupId = gq.id')
            .where('gq.createdBy = :agencyId', { agencyId });

        qb.orWhere('gq.createdBy IN (:...agentIds)', { agentIds: await this.getAgentIdsByAgency(agencyId) });

        return await qb.getMany();
    }
}
