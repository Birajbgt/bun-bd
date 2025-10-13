import { SetMetadata } from '@nestjs/common';
import { UserRole } from '@/common/enum/user.enum';

export const REQUIRED_ROLES_KEY = 'required_roles';
export const REQUIRED_PERMISSIONS_KEY = 'required_permissions';

export const RequiredRoles = (...roles: UserRole[]) => SetMetadata(REQUIRED_ROLES_KEY, roles);

export const RequiredPermissions = (...permissions: string[]) => SetMetadata(REQUIRED_PERMISSIONS_KEY, permissions);
