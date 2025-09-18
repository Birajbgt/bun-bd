import { Injectable, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { AgentEntity } from '@/agent/agent.entity';
import { TripQueryEntity } from '@/trip-query/trip-query.entity';
import { TripQueryInput, TripQueryListOutput, TripQueryOutput } from '@/trip-query/trip-query.schema';
import { GroupQueryListOutput } from '@/group-query/group-query.schema';

@Injectable()
export class TripQueryRepository {
    private readonly logger = new Logger(TripQueryRepository.name);
    constructor(private readonly dataSource: DataSource) {}
    private async getAgentIdsByAgency(agencyId: string): Promise<string[]> {
        const agents = await this.dataSource.getRepository(AgentEntity).find({
            where: { agencyId },
            select: ['id'],
        });

        return agents.map((a) => a.id);
    }

    async createTripQuery(input: TripQueryInput, user: any) {
        const tripRepo = this.dataSource.getRepository(TripQueryEntity);

        const trip = await tripRepo.save(
            tripRepo.create({
                name: input.name,
                email: input.email,
                contactNumber: input.contactNumber,
                startingDate: input.startingDate,
                endingDate: input.endingDate,
                country: input.country,
                city: input.city,
                airline: input.airline,
                adultMale: input.adultMale,
                adultFemale: input.adultFemale,
                children: input.child,
                numberOfRooms: input.numberOfRooms,
                accommodations: input.accommodations,
                foodIncluded: input.food,
                guideRequired: input.guide,
                privateTransport: input.privateTransport,
                specialRequest: input.specialRequest,
                createdBy: user.id,
                createdByRole: user.role,
            })
        );

        return trip;
    }
    async getTripDestinationsByTripId(tripId: string): Promise<TripQueryEntity | null> {
        return this.dataSource
            .getRepository(TripQueryEntity)
            .createQueryBuilder('gq')
            .where('gq.id = :tripId', { tripId })
            .getOne();
    }

    async getAllTripQueries(limit = 10, offset = 0): Promise<TripQueryListOutput> {
        const qb = this.dataSource
            .getRepository(TripQueryEntity)
            .createQueryBuilder('gq')
            .orderBy('gq.createdAt', 'DESC')
            .take(limit)
            .skip(offset);

        const [data, total] = await qb.getManyAndCount();

        return {
            data: data,
            total,
        };
    }

    async getTripQueryByUserId(userId: string): Promise<TripQueryListOutput> {
        const qb = this.dataSource
            .getRepository(TripQueryEntity)
            .createQueryBuilder('gq')
            .where('gq.createdBy = :userId', { userId });
        const [items, total] = await qb.getManyAndCount();

        return {
            data: items,
            total,
        };
    }

    async getTripQueriesByAgency(agencyId: string): Promise<TripQueryListOutput> {
        const agentIds = await this.getAgentIdsByAgency(agencyId);

        const qb = this.dataSource
            .getRepository(TripQueryEntity)
            .createQueryBuilder('gq')
            .where('gq.createdBy = :agencyId', { agencyId })
            .orWhere('gq.createdBy IN (:...agentIds)', { agentIds });

        const [items, total] = await qb.getManyAndCount();

        return {
            data: items,
            total,
        };
    }
}
