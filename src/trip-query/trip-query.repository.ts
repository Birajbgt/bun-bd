import { Injectable, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { AgentEntity } from '@/agent/agent.entity';
import { TripQueryEntity } from '@/trip-query/trip-query.entity';
import { TripQueryInput, TripQueryListOutput } from '@/trip-query/trip-query.schema';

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
        try {
            const tripRepo = this.dataSource.getRepository(TripQueryEntity);
            return await tripRepo.save(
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
                    ticketCategory: input.ticketCategory,
                    foodIncluded: input.food,
                    guideRequired: input.guide,
                    privateTransport: input.privateTransport,
                    specialRequest: input.specialRequest,
                    createdBy: user.id,
                    createdByRole: user.role,
                })
            );
        } catch (error) {
            Logger.error(error);
            throw error;
        }
    }
    async getTripDestinationsByTripId(tripId: string): Promise<TripQueryEntity | null> {
        return this.dataSource
            .getRepository(TripQueryEntity)
            .createQueryBuilder('gq')
            .where('gq.id = :tripId', { tripId })
            .getOne();
    }

    async getAllTripQueries(limit: number, offset: number): Promise<TripQueryListOutput> {
        const [data, total] = await this.dataSource
            .getRepository(TripQueryEntity)
            .createQueryBuilder('gq')
            .orderBy('gq.createdAt', 'DESC')
            .take(limit)
            .skip(offset)
            .getManyAndCount();

        return { data, total };
    }

    async getTripQueryByUserId(userId: string, limit = 10, offset = 0): Promise<TripQueryListOutput> {
        const [data, total] = await this.dataSource
            .getRepository(TripQueryEntity)
            .createQueryBuilder('gq')
            .where('gq.createdBy = :userId', { userId })
            .orderBy('gq.createdAt', 'DESC')
            .take(limit)
            .skip(offset)
            .getManyAndCount();

        return { data, total };
    }

    async getTripQueriesByAgency(agencyId: string, limit = 10, offset = 0): Promise<TripQueryListOutput> {
        const agentIds = await this.getAgentIdsByAgency(agencyId);

        const [data, total] = await this.dataSource
            .getRepository(TripQueryEntity)
            .createQueryBuilder('gq')
            .where('gq.createdBy = :agencyId', { agencyId })
            .orWhere('gq.createdBy IN (:...agentIds)', { agentIds })
            .orderBy('gq.createdAt', 'DESC')
            .take(limit)
            .skip(offset)
            .getManyAndCount();

        return { data, total };
    }

    async updateTripQueryStatus(tripId: string, isActive: boolean): Promise<TripQueryEntity> {
        try {
            const tripRepo = this.dataSource.getRepository(TripQueryEntity);

            const trip = await tripRepo.findOne({ where: { id: tripId } });
            if (!trip) {
                throw new Error(`Trip query with ID ${tripId} not found`);
            }

            trip.isActive = isActive;
            return await tripRepo.save(trip);
        } catch (error) {
            Logger.error(error);
            throw error;
        }
    }
}
