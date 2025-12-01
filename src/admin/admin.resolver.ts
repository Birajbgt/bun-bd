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
    BlockAdminInput,
    UnblockAdminInput,
    BlockAdminResponse,
    UnblockAdminResponse,
    UpdateAdminProfileInput,
    UpdateAdminPermissionsInput,
} from '@/admin/admin.schema';
import { InternalServerErrorException, Logger, UnauthorizedException, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { CommonResponse } from '@/common/schemas/common.schema';
import { UserRole } from '@/common/enum/user.enum';
import { RequiredPermissions } from '@/permissions/permissions.decorator';
import { Permissions } from '@/permissions/permissions.constants';

@Resolver(() => AdminEntity)
@UseGuards(JwtAuthGuard)
export class AdminResolver {
    private readonly logger = new Logger(AdminResolver.name);

    constructor(private readonly service: AdminService) {}

    @Mutation(() => CreateSubAdminResponse)
    @RequiredPermissions(Permissions.ADMIN_CREATE)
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

    @Query(() => GetAllSubAdminsResponse)
    @RequiredPermissions(Permissions.ADMIN_READ)
    async getAllSubAdmins(
        @Args('limit') limit: number,
        @Args('offset') offset: number
    ): Promise<GetAllSubAdminsResponse> {
        try {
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
    @RequiredPermissions(Permissions.ADMIN_READ)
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
    @RequiredPermissions(Permissions.ADMIN_UPDATE)
    async updateAdminMarkup(
        @Args('input') input: UpdateAdminMarkupInput,
        @Context() { req }: { req: { user: { id: string } } }
    ): Promise<CommonResponse | null> {
        const adminId = req.user?.id;

        if (!adminId) {
            throw new InternalServerErrorException('Admin ID not found in request');
        }

        await this.service.updateMarkup(adminId, input);
        return {
            success: true,
            message: 'Admin markups updated successfully',
        };
    }

    @Mutation(() => CommonResponse)
    @RequiredPermissions(Permissions.ADMIN_UPDATE)
    async updateAdmin(@Args('input') input: UpdateAdminPermissionsInput): Promise<CommonResponse | null> {
        await this.service.updatePermission(input);
        return {
            success: true,
            message: 'Admin permission updated successfully',
        };
    }

    @Query(() => GetSubAdminByIdResponse)
    @UseGuards(JwtAuthGuard)
    @RequiredPermissions(Permissions.ADMIN_READ)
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
    @RequiredPermissions(Permissions.ADMIN_UPDATE)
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

    @Mutation(() => BlockAdminResponse)
    @RequiredPermissions(Permissions.ADMIN_MANAGE)
    async blockAdmin(@Args('input') input: BlockAdminInput, @Context() context: any): Promise<BlockAdminResponse> {
        const { req } = context;
        const adminRole = req.user?.role;
        const userId = req.user?.id;

        if (!userId) {
            throw new UnauthorizedException('User not authenticated.');
        }
        if (adminRole !== UserRole.ADMIN) {
            throw new UnauthorizedException('Only super admin can block other admins.');
        }
        const isSuperAdmin = await this.service.checkSuperadmin(userId);
        if (!isSuperAdmin) {
            throw new UnauthorizedException('Only super admin can block other admins.');
        }
        try {
            await this.service.blockAdmin(input.id, input.blockExpireTimestamp);
            return {
                success: true,
                message: 'Admin blocked successfully',
            };
        } catch (error) {
            this.logger.error('Error blocking admin:', error);
            throw new InternalServerErrorException('Could not block admin');
        }
    }

    @Mutation(() => UnblockAdminResponse)
    @RequiredPermissions(Permissions.ADMIN_MANAGE)
    async unblockAdmin(
        @Args('input') input: UnblockAdminInput,
        @Context() context: any
    ): Promise<UnblockAdminResponse> {
        const { req } = context;
        const adminRole = req.user?.role;

        const userId = req.user?.id;

        if (!userId) {
            throw new UnauthorizedException('User not authenticated.');
        }
        if (adminRole !== UserRole.ADMIN) {
            throw new UnauthorizedException('Only super admin can block other admins.');
        }
        const isSuperAdmin = await this.service.checkSuperadmin(userId);
        if (!isSuperAdmin) {
            throw new UnauthorizedException('Only super admin can block other admins.');
        }
        try {
            await this.service.unblockAdmin(input.id);
            return {
                success: true,
                message: 'Admin unblocked successfully',
            };
        } catch (error) {
            this.logger.error('Error unblocking admin:', error);
            throw new InternalServerErrorException('Could not unblock admin');
        }
    }
}
