import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import { AdminEntity } from '@/admin/admin.entity';
import { AdminService } from '@/admin/admin.service';
import {
    AdminMarkupResponse,
    CreateSubAdminRequest,
    CreateSubAdminResponse,
    GetAllSubAdminsResponse,
    GetSubAdminByIdResponse,
    UpdateAdminMarkupInput,
    UpdateAdminProfileInput,
} from '@/admin/admin.schema';
import { InternalServerErrorException, Logger, UnauthorizedException, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { CommonResponse } from '@/common/schemas/common.schema';

@Resolver(() => AdminEntity)
@UseGuards(JwtAuthGuard)
export class AdminResolver {
    private readonly logger = new Logger(AdminResolver.name);

    constructor(private readonly service: AdminService) {}

    @Mutation(() => CreateSubAdminResponse)
    async createSubAdmin(@Args('input') input: CreateSubAdminRequest): Promise<CreateSubAdminResponse> {
        try {
            const id = await this.service.createSubAdmin(input);
            return {
                success: true,
                message: 'Sub Admin created successfully',
                id: id,
            };
        } catch (error) {
            this.logger.error('Error creating sub-admin:', error);
            throw new InternalServerErrorException('Could not create sub-admin');
        }
    }

    @Query(() => [AdminEntity])
    async getAllSubAdmins(
        @Args('limit') limit: number,
        @Args('offset') offset: number
    ): Promise<GetAllSubAdminsResponse> {
        try {
            this.logger.log('Fetching sub-admins...');
            const res = await this.service.getAllSubAdmins(limit, offset);
            return {
                success: true,
                message: 'Sub Admins fetched successfully',
                admins: res.admins,
                total: res.total,
            };
        } catch (error) {
            this.logger.error('Error fetching sub-admins:', error);
            throw new InternalServerErrorException('Could not fetch sub-admins');
        }
    }

    @Query(() => GetSubAdminByIdResponse)
    async getSubAdminById(@Args('id') id: string): Promise<GetSubAdminByIdResponse | null> {
        try {
            const res = await this.service.getSubAdminById(id);
            if (!res) {
                this.logger.error('Sub Admin not found with id: ' + id + '');
                return null;
            }
            return {
                success: true,
                message: 'Sub Admin fetched successfully',
                admin: res,
            };
        } catch (error) {
            this.logger.error('Error fetching sub-admin by id:', error);
            throw new InternalServerErrorException('Could not fetch sub-admin by id');
        }
    }
    @Mutation(() => CommonResponse)
    async updateAdminMarkup(
        @Args('input') input: UpdateAdminMarkupInput,
        @Context() { req }: { req: { user: { id: string } } }
    ): Promise<CommonResponse | null> {
        try {
            const adminId = req.user?.id;

            if (!adminId) {
                throw new InternalServerErrorException('Admin ID not found in request');
            }

            await this.service.updateMarkup(adminId, input);
            return {
                success: true,
                message: 'Admin markups updated successfully',
            };
        } catch (error) {
            this.logger.error(`Error updating markups:`, error);
            throw error;
        }
    }

    @Query(() => GetSubAdminByIdResponse)
    @UseGuards(JwtAuthGuard)
    async getAdmin(@Context() { req }: { req: { user: { id: string } } }): Promise<GetSubAdminByIdResponse> {
        const userId = req.user.id;

        const res = await this.service.getAdminById(userId);
        if (!res) {
            this.logger.error(`Admin not found with id from token: ${userId}`);
            throw new UnauthorizedException('Admin not found');
        }
        this.logger.log(res);

        return {
            success: true,
            message: 'Admin fetched successfully',
            admin: res,
        };
    }
    @Query(() => AdminMarkupResponse)
    async getAdminMarkup(): Promise<AdminMarkupResponse | null> {
        const res = await this.service.adminMarkup();
        return {
            success: true,
            message: 'Admin markup fetched successfully',
            admin: res,
        };
    }

    @Mutation(() => GetSubAdminByIdResponse)
    @UseGuards(JwtAuthGuard)
    async updateAdminProfile(
        @Context() { req }: { req: { user: { id: string } } },
        @Args('input') input: UpdateAdminProfileInput
    ): Promise<GetSubAdminByIdResponse> {
        const userId = req.user.id;

        const res = await this.service.updateAdminProfile(userId, input);
        if (!res) {
            this.logger.error(`Admin not found with id from token: ${userId}`);
            throw new UnauthorizedException('Admin not found');
        }

        return {
            success: true,
            message: 'Admin updated successfully',
            admin: res,
        };
    }

    @Mutation(() => CommonResponse)
    @UseGuards(JwtAuthGuard)
    async deleteMyProfile(@Context() { req }: { req: { user: { id: string } } }): Promise<CommonResponse> {
        const userId = req.user.id;

        const success = await this.service.deleteMyProfile(userId);
        if (!success) {
            this.logger.error(`Admin not found with id from token: ${userId}`);
            throw new UnauthorizedException('Admin not found');
        }

        return {
            success: true,
            message: 'Admin deleted successfully',
        };
    }
}
