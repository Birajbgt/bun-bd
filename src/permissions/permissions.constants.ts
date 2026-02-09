const modules = [
    'user',
    'admin',
    'agent',
    'admin',
    'agency',
    'banner',
    'bookings',
    'settlement',
    'commission',
    'discount',
    'notification',
    'email',
    'payment',
    'pnr',
    'upload',
    'transaction',
    'queries',
    'blogs',
    'tos',
    'privacy',
    'faqs',
    'trip',
    'heli',
    'permission',
    'notices',
    'markup',
    'ttl',
    'support',
    'wallet',
] as const;

const actions = ['create', 'read', 'update', 'delete', 'manage'] as const;

const permissionsList: string[] = modules.flatMap((module) => actions.map((action) => `${module}.${action}`));

export const Permissions = permissionsList.reduce(
    (acc, permission) => {
        const key = permission.replace('.', '_').toUpperCase();
        acc[key] = permission;
        return acc;
    },
    {} as Record<string, string>
);

export const PERMISSIONS_ARRAY = permissionsList;
