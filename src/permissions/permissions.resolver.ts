import { Args, Mutation, Resolver } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { PermissionsService } from '@/permissions/permissions.service';
import { UserRole } from '@/common/enum/user.enum';
import { RequiredPermissions } from '@/permissions/permissions.decorator';
import { Permissions } from '@/permissions/permissions.constants';
import { PermissionsGuard } from '@/permissions/permissions.guard';
import { CommonResponse } from '@/common/schemas/common.schema';

@Resolver()
export class PermissionsResolver {
    constructor(private readonly permissionsService: PermissionsService) {}

    @Mutation(() => CommonResponse)
    @UseGuards(PermissionsGuard)
    @RequiredPermissions(Permissions.PERMISSION_MANAGE)
    async updateUserPermissions(
        @Args('userId') userId: string,
        @Args('role', { type: () => UserRole }) role: UserRole,
        @Args('permissions', { type: () => [String] }) permissions: string[]
    ): Promise<CommonResponse> {
        await this.permissionsService.updateUserPermissions(role, userId, permissions);
        return {
            success: true,
            message: 'Permissions updated successfully.',
        };
    }
    @Mutation(() => CommonResponse)
    async updateDefaultPermissions(): Promise<CommonResponse> {
        await this.permissionsService.updateDefaultPermissionsForAll();
        return {
            success: true,
            message: 'Permissions updated successfully.',
        };
    }
}
