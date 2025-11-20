import { DEFAULT_ROLE_PERMISSIONS } from '@/permissions/permission.default';
import { UserRole } from '@/common/enum/user.enum';

export const assignDefaultPermissions = (role: UserRole): string[] => {
    return DEFAULT_ROLE_PERMISSIONS[role] || [];
};
