import { registerEnumType } from '@nestjs/graphql';

export enum Role {
    ADMIN = 'ADMIN',
    SUBADMIN = 'SUBADMIN',
    AGENT = 'AGENT',
    AGENCY = 'AGENCY',
    USER = 'USER',
}

export enum Gender {
    MALE = 'MALE',
    FEMALE = 'FEMALE',
    OTHER = 'OTHER',
}

export enum AccountType {
    GOOGLE = 'GOOGLE',
    WEB = 'WEB',
}

registerEnumType(Role, { name: 'Role' });
registerEnumType(Gender, { name: 'Gender' });
registerEnumType(AccountType, { name: 'AccountType' });
