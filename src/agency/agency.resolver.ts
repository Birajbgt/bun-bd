import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { AgencyService } from '@/agency/agency.service';
import { CreateAgencyRequest, CreateAgencyResponse } from '@/agency/agency.schema';
import { InternalServerErrorException, Logger } from '@nestjs/common';
import { AgencyEntity } from '@/agency/agency.entity';

@Resolver()
export class AgencyResolver {
    private readonly logger = new Logger(AgencyResolver.name);

    constructor(private readonly service: AgencyService) {}

    @Mutation(() => CreateAgencyResponse)
    async createAgency(@Args('input') input: CreateAgencyRequest): Promise<CreateAgencyResponse> {
        try {
            const id = await this.service.createAgency(input);
            return {
                success: true,
                message: 'Agency created successfully',
                id: id,
            };
        } catch (error) {
            this.logger.error('Error creating agency:', error);
            throw error;
        }
    }

    @Query(() => AgencyEntity)
    async getAgencyById(@Args('id') id: string): Promise<AgencyEntity | null> {
        try {
            const agency = await this.service.getAgencyByEmail(id);
            if (!agency) {
                this.logger.error('Agency not found with id: ' + id + '');
                return null;
            }
            return agency;
        } catch (error) {
            this.logger.error('Error fetching agency by id:', error);
            throw new InternalServerErrorException('Could not fetch agency by id');
        }
    }
}
