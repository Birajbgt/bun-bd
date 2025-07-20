import { registerEnumType } from '@nestjs/graphql';

export enum AdminRole {
    SUPERADMIN = 'SUPERADMIN',
    SUBADMIN = 'SUBADMIN',
}

registerEnumType(AdminRole, { name: 'AdminRole' });
