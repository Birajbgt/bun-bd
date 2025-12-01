import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import { AgencyService } from '@/agency/agency.service';
import {
    CreateAgencyRequest,
    CreateAgencyResponse,
    GetAgencyByIdResponse,
    GetAgencyResponse,
    GetAllAgenciesResponse,
    UpdateAgencyMarkupInput,
    UpdateAgencyMarkupLimitInput,
    BlockAgencyInput,
    UnblockAgencyInput,
    BlockAgencyResponse,
    UnblockAgencyResponse,
    UpdateAgencyProfileInput,
} from '@/agency/agency.schema';
import { InternalServerErrorException, Logger, UnauthorizedException, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { UserRole } from '@/common/enum/user.enum';
import { AdminService } from '@/admin/admin.service';
import { RequiredPermissions } from '@/permissions/permissions.decorator';
import { Permissions } from '@/permissions/permissions.constants';
import { UpdatePermissionsInput } from '@/admin/admin.schema';

@Resolver()
@UseGuards(JwtAuthGuard)
export class AgencyResolver {
    private readonly logger = new Logger(AgencyResolver.name);

    constructor(
        private readonly service: AgencyService,
        private readonly adminService: AdminService
    ) {}

    @Mutation(() => CreateAgencyResponse)
    @RequiredPermissions(Permissions.AGENCY_CREATE)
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

    @Query(() => GetAllAgenciesResponse)
    @RequiredPermissions(Permissions.AGENCY_READ)
    async getAllAgencies(
        @Args('limit') limit: number,
        @Args('offset') offset: number
    ): Promise<GetAllAgenciesResponse> {
        try {
            const res = await this.service.getAllAgencies(limit, offset);
            const mappedAgencies = res.agency.map((agency) => {
                let ttlTime: number | null = null;
                if (agency.ttl && agency.ttl.length > 0) {
                    const latestTTL = agency.ttl.reduce((prev, curr) =>
                        Number(curr.createdAt) > Number(prev.createdAt) ? curr : prev
                    );
                    ttlTime = Number(latestTTL.timeLimit);
                }

                return {
                    ...agency,
                    ttlTime,
                };
            });
            return {
                success: true,
                message: 'Agencies fetched successfully',
                agencies: mappedAgencies,
                total: res.total,
            };
        } catch (error) {
            this.logger.error('Error fetching agencies:', error);
            throw error;
        }
    }

    @Query(() => GetAgencyByIdResponse)
    @RequiredPermissions(Permissions.AGENCY_READ)
    async getAgencyById(@Args('id') id: string): Promise<GetAgencyByIdResponse | null> {
        try {
            const res = await this.service.getAgencyById(id);
            if (!res) {
                this.logger.error('Agency not found with id: ' + id + '');
                return null;
            }
            this.logger.log(res);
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

    @Query(() => GetAgencyByIdResponse)
    @RequiredPermissions(Permissions.AGENCY_READ)
    @UseGuards(JwtAuthGuard)
    async getAgency(@Context() { req }: { req: { user: { id: string } } }): Promise<GetAgencyByIdResponse> {
        const userId = req.user.id;

        const res = await this.service.getAgencyById(userId);
        if (!res) {
            this.logger.error(`Agency not found with id from token: ${userId}`);
            throw new UnauthorizedException('Agency not found');
        }
        this.logger.log(res);

        return {
            success: true,
            message: 'Agency fetched successfully',
            agency: res,
        };
    }

    @Mutation(() => GetAgencyResponse)
    @RequiredPermissions(Permissions.AGENCY_UPDATE)
    async updateAgencyMarkup(
        @Args('input') input: UpdateAgencyMarkupInput,
        @Context() { req }: { req: { user: { id: string } } }
    ): Promise<GetAgencyResponse> {
        const agencyId = req.user?.id;

        if (!agencyId) {
            throw new InternalServerErrorException('Admin ID not found in request');
        }
        const agency = await this.service.updateAgencyMarkup(agencyId, input);
        return {
            success: true,
            message: 'Markup Set Successfully',
            agency: agency,
        };
    }

    @Mutation(() => GetAgencyResponse)
    @RequiredPermissions(Permissions.AGENCY_UPDATE)
    async updateAgencyLimitMarkup(
        @Args('input') input: UpdateAgencyMarkupLimitInput,
        @Context() { req }: { req: { user: { id: string } } }
    ): Promise<GetAgencyResponse | null> {
        const admin = req.user?.id;

        if (!admin) {
            throw new InternalServerErrorException('Admin ID not found in request');
        }
        try {
            const agency = await this.service.updateAgencyMarkupLimit(admin, input);
            return {
                success: true,
                message: 'Markup limit Set Successfully',
                agency: agency,
            };
        } catch (error) {
            this.logger.error(`Error updating markups:`, error);
            throw error;
        }
    }

    @Mutation(() => GetAgencyResponse)
    @RequiredPermissions(Permissions.AGENCY_UPDATE)
    async updateAgencyPermission(
        @Args('input') input: UpdatePermissionsInput,
        @Context() { req }: { req: { user: { id: string } } }
    ): Promise<GetAgencyResponse | null> {
        const admin = req.user?.id;

        if (!admin) {
            throw new InternalServerErrorException('Admin ID not found in request');
        }
        try {
            const agency = await this.service.updateAgencyPermission(input);
            return {
                success: true,
                message: 'Markup Permission Updated Successfully',
                agency: agency,
            };
        } catch (error) {
            this.logger.error(`Error updating markups:`, error);
            throw error;
        }
    }

    @Mutation(() => BlockAgencyResponse)
    @RequiredPermissions(Permissions.AGENCY_MANAGE)
    async blockAgency(@Args('input') input: BlockAgencyInput, @Context() context: any): Promise<BlockAgencyResponse> {
        const { req } = context;
        const adminRole = req.user?.role;
        const userId = req.user?.id;

        if (!userId) {
            throw new UnauthorizedException('User not authenticated.');
        }
        if (adminRole !== UserRole.ADMIN) {
            throw new UnauthorizedException('Only super admin can block other admins.');
        }
        const isSuperAdmin = await this.adminService.checkSuperadmin(userId);
        if (!isSuperAdmin) {
            throw new UnauthorizedException('Only super admin can block other admins.');
        }

        try {
            await this.service.blockAgency(input.id, input.blockExpireTimestamp);
            return {
                success: true,
                message: 'Agency blocked successfully',
            };
        } catch (error) {
            this.logger.error('Error blocking agency:', error);
            throw new InternalServerErrorException('Could not block agency');
        }
    }

    @Mutation(() => UnblockAgencyResponse)
    @RequiredPermissions(Permissions.AGENCY_MANAGE)
    async unblockAgency(
        @Args('input') input: UnblockAgencyInput,
        @Context() context: any
    ): Promise<UnblockAgencyResponse> {
        const { req } = context;
        const adminRole = req.user?.role;
        const userId = req.user?.id;

        if (!userId) {
            throw new UnauthorizedException('User not authenticated.');
        }
        if (adminRole !== UserRole.ADMIN) {
            throw new UnauthorizedException('Only super admin can block other admins.');
        }
        const isSuperAdmin = await this.adminService.checkSuperadmin(userId);
        if (!isSuperAdmin) {
            throw new UnauthorizedException('Only super admin can block other admins.');
        }
        try {
            await this.service.unblockAgency(input.id);
            return {
                success: true,
                message: 'Agency unblocked successfully',
            };
        } catch (error) {
            this.logger.error('Error unblocking agency:', error);
            throw new InternalServerErrorException('Could not unblock agency');
        }
    }

    @Mutation(() => GetAgencyResponse)
    @UseGuards(JwtAuthGuard)
    @RequiredPermissions(Permissions.AGENCY_UPDATE)
    async updateAgencyProfile(
        @Context() { req }: { req: { user: { id: string } } },
        @Args('input') input: UpdateAgencyProfileInput
    ): Promise<GetAgencyResponse> {
        const userId = req.user.id;

        const res = await this.service.updateAgencyProfile(userId, input);
        if (!res) {
            this.logger.error(`Agency not found with id from token: ${userId}`);
            throw new UnauthorizedException('Agency not found');
        }

        return {
            success: true,
            message: 'Agency updated successfully',
            agency: res,
        };
    }
}
