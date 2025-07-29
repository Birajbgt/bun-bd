import { registerEnumType } from '@nestjs/graphql';

export enum UserRole {
    ADMIN = 'ADMIN',
    AGENT = 'AGENT',
    AGENCY = 'AGENCY',
    USER = 'USER',
    GUEST = 'GUEST',
}

export enum UserGender {
    MALE = 'MALE',
    FEMALE = 'FEMALE',
    OTHER = 'OTHER',
}

export enum UserAccountType {
    GOOGLE = 'GOOGLE',
    WEB = 'WEB',
}

registerEnumType(UserRole, { name: 'UserRole' });
registerEnumType(UserGender, { name: 'UserGender' });
registerEnumType(UserAccountType, { name: 'UserAccountType' });
