const modules = [
    'user',
    'admin',
    'agency',
    'agent',
    'commission',
    'discount',
    'notification',
    'payment',
    'upload',
    'airport',
    'transaction',
    'permission',
];

const actions = ['create', 'read', 'update', 'delete', 'list', 'manage'];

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
