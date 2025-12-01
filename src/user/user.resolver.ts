import { Resolver, Mutation, Args, Query, Context } from '@nestjs/graphql';
import { InternalServerErrorException, Logger, UnauthorizedException, UseGuards } from '@nestjs/common';
import {
    CreateUserInput,
    CreateUserResponse,
    GetAllUsersResponse,
    GetUserByIdResponse,
    UpdateUserProfileInput,
    BlockUserInput,
    UnblockUserInput,
    BlockUserResponse,
    UnblockUserResponse,
} from '@/user/user.schema';
import { UserService } from '@/user/user.service';
import { UserEntity } from '@/user/user.entity';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { UserRole } from '@/common/enum/user.enum';
import { AdminService } from '@/admin/admin.service';
import { RequiredPermissions } from '@/permissions/permissions.decorator';
import { Permissions } from '@/permissions/permissions.constants';
import { UpdatePermissionsInput } from '@/admin/admin.schema';

@Resolver(() => UserEntity)
export class UserResolver {
    private readonly logger = new Logger(UserResolver.name);

    constructor(
        private readonly service: UserService,
        private readonly adminService: AdminService
    ) {}

    @Mutation(() => CreateUserResponse)
    async createUser(
        @Args('createUserInput', { type: () => CreateUserInput }) createUserInput: CreateUserInput
    ): Promise<CreateUserResponse> {
        try {
            const id = await this.service.createUser(createUserInput);
            return {
                success: true,
                message: 'User created successfully',
                id: id,
            };
        } catch (error) {
            if (error instanceof UnauthorizedException) {
                throw error;
            }
            this.logger.error('Unexpected error during user creation:', error);
            throw new InternalServerErrorException('Failed to create user');
        }
    }

    @Query(() => GetAllUsersResponse)
    @RequiredPermissions(Permissions.USER_READ)
    @UseGuards(JwtAuthGuard)
    async getAllUsers(@Args('limit') limit: number, @Args('offset') offset: number): Promise<GetAllUsersResponse> {
        try {
            const res = await this.service.getAllUsers(limit, offset);
            return {
                success: true,
                message: 'Users fetched successfully',
                users: res.users,
                total: res.total,
            };
        } catch (error) {
            this.logger.error('Error fetching users:', error);
            throw new InternalServerErrorException('Failed to fetch users');
        }
    }

    @Query(() => GetUserByIdResponse)
    @RequiredPermissions(Permissions.USER_READ)
    @UseGuards(JwtAuthGuard)
    async getUserById(@Args('id') id: string): Promise<GetUserByIdResponse | null> {
        try {
            const res = await this.service.getUserById(id);
            if (!res) {
                this.logger.error('User not found with id: ' + id + '');
                return null;
            }
            return {
                success: true,
                message: 'User fetched successfully',
                user: res,
            };
        } catch (error) {
            this.logger.error('Error fetching user by id:', error);
            throw new InternalServerErrorException('Failed to fetch user by id');
        }
    }

    @Query(() => GetUserByIdResponse)
    @UseGuards(JwtAuthGuard)
    @RequiredPermissions(Permissions.USER_READ)
    async getUser(@Context() { req }: { req: { user: { id: string } } }): Promise<GetUserByIdResponse> {
        const userId = req.user.id;

        const res = await this.service.getUserById(userId);
        if (!res) {
            this.logger.error(`User not found with id from token: ${userId}`);
            throw new UnauthorizedException('User not found');
        }

        return {
            success: true,
            message: 'User fetched successfully',
            user: res,
        };
    }

    @Mutation(() => GetUserByIdResponse)
    @UseGuards(JwtAuthGuard)
    @RequiredPermissions(Permissions.USER_UPDATE)
    async updateUserProfile(
        @Context() { req }: { req: { user: { id: string } } },
        @Args('input') input: UpdateUserProfileInput
    ): Promise<GetUserByIdResponse> {
        const userId = req.user.id;

        const res = await this.service.updateUserProfile(userId, input);
        if (!res) {
            this.logger.error(`User not found with id from token: ${userId}`);
            throw new UnauthorizedException('User not found');
        }

        return {
            success: true,
            message: 'User updated successfully',
            user: res,
        };
    }

    @Mutation(() => BlockUserResponse)
    @UseGuards(JwtAuthGuard)
    @RequiredPermissions(Permissions.USER_MANAGE)
    async blockUser(@Args('input') input: BlockUserInput, @Context() context: any): Promise<BlockUserResponse> {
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
            await this.service.blockUser(input.id, input.blockExpireTimestamp);
            return {
                success: true,
                message: 'User blocked successfully',
            };
        } catch (error) {
            this.logger.error('Error blocking user:', error);
            throw new InternalServerErrorException('Could not block user');
        }
    }

    @Mutation(() => UnblockUserResponse)
    @UseGuards(JwtAuthGuard)
    @RequiredPermissions(Permissions.USER_MANAGE)
    async unblockUser(@Args('input') input: UnblockUserInput, @Context() context: any): Promise<UnblockUserResponse> {
        const { req } = context;
        const adminRole = req.user?.role;
        const userId = req.user?.id;
        if (adminRole !== UserRole.ADMIN) {
            throw new UnauthorizedException('Only super admin can block other admins.');
        }
        const isSuperAdmin = await this.adminService.checkSuperadmin(userId);
        if (!isSuperAdmin) {
            throw new UnauthorizedException('Only super admin can block other admins.');
        }

        try {
            await this.service.unblockUser(input.id);
            return {
                success: true,
                message: 'User unblocked successfully',
            };
        } catch (error) {
            this.logger.error('Error unblocking user:', error);
            throw new InternalServerErrorException('Could not unblock user');
        }
    }

    @Mutation(() => GetUserByIdResponse)
    @UseGuards(JwtAuthGuard)
    @RequiredPermissions(Permissions.USER_MANAGE)
    async updateUserPermission(
        @Context() { req }: { req: { user: { id: string } } },
        @Args('input') input: UpdatePermissionsInput
    ): Promise<GetUserByIdResponse> {
        const userId = req.user.id;

        const res = await this.service.updateUserPermission(input);
        if (!res) {
            this.logger.error(`User not found with id from token: ${userId}`);
            throw new UnauthorizedException('User not found');
        }

        return {
            success: true,
            message: 'User updated successfully',
            user: res,
        };
    }

}
