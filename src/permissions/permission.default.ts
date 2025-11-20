import { Permissions } from '@/permissions/permissions.constants';
import { UserRole } from '@/common/enum/user.enum';

export const DEFAULT_ROLE_PERMISSIONS = {
    [UserRole.ADMIN]: [
        Permissions.USER_READ,
        Permissions.AGENT_READ,
        Permissions.AGENT_CREATE,
        Permissions.AGENT_UPDATE,
        Permissions.TRANSACTION_READ,
        Permissions.DISCOUNT_READ,
        Permissions.DISCOUNT_CREATE,
        Permissions.DISCOUNT_UPDATE,
        Permissions.NOTIFICATION_READ,
        Permissions.PAYMENT_READ,
        Permissions.UPLOAD_MANAGE,
        Permissions.AGENCY_UPDATE,
    ],
    [UserRole.AGENCY]: [
        Permissions.USER_READ,
        Permissions.AGENT_READ,
        Permissions.AGENT_CREATE,
        Permissions.AGENT_UPDATE,
        Permissions.TRANSACTION_READ,
        Permissions.DISCOUNT_READ,
        Permissions.DISCOUNT_CREATE,
        Permissions.DISCOUNT_UPDATE,
        Permissions.NOTIFICATION_READ,
        Permissions.PAYMENT_READ,
        Permissions.UPLOAD_MANAGE,
    ],
    [UserRole.AGENT]: [
        Permissions.USER_READ,
        Permissions.TRANSACTION_READ,
        Permissions.TRANSACTION_CREATE,
        Permissions.DISCOUNT_READ,
        Permissions.NOTIFICATION_READ,
        Permissions.UPLOAD_MANAGE,
    ],

    [UserRole.USER]: [
        Permissions.USER_READ,
        Permissions.USER_UPDATE,
        Permissions.TRANSACTION_CREATE,
        Permissions.TRANSACTION_READ,
        Permissions.NOTIFICATION_READ,
    ],
};
