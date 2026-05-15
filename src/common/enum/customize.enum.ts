import { registerEnumType } from '@nestjs/graphql';

export enum PackageType {
    TRIP = 'TRIP',
    HELI = 'HELI',
}

registerEnumType(PackageType, { name: 'PackageType' });
