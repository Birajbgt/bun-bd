import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { AgencyService } from '@/agency/agency.service';
import {
    CreateAgencyRequest,
    CreateAgencyResponse,
    GetAgencyByIdResponse,
    GetAllAgenciesResponse,
} from '@/agency/agency.schema';
import { Logger, UseGuards } from '@nestjs/common';
import { AgencyEntity } from '@/agency/agency.entity';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';

@Resolver()
@UseGuards(JwtAuthGuard)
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

    @Query(() => [AgencyEntity])
    async getAllAgencies(
        @Args('limit') limit: number,
        @Args('offset') offset: number
    ): Promise<GetAllAgenciesResponse> {
        try {
            const res = await this.service.getAllAgencies(limit, offset);
            return {
                success: true,
                message: 'Agencies fetched successfully',
                agencies: res.admins,
                total: res.total,
            };
        } catch (error) {
            this.logger.error('Error fetching agencies:', error);
            throw error;
        }
    }

    @Query(() => AgencyEntity)
    async getAgencyById(@Args('id') id: string): Promise<GetAgencyByIdResponse | null> {
        try {
            const res = await this.service.getAgencyById(id);
            if (!res) {
                this.logger.error('Agency not found with id: ' + id + '');
                return null;
            }
            return {
                success: true,
                message: 'Agency fetched successfully',
                agency: res,
            };
        } catch (error) {
            this.logger.error('Error fetching agency by id:', error);
            throw error;
        }
    }
}
