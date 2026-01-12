import { registerEnumType } from '@nestjs/graphql';

export enum FaqCategoryEnum {
    TRIP_QUERIES = 'TRIP_QUERIES',
    PAYMENT = 'PAYMENT',
    BOOKING = 'BOOKING',
    CANCELLATION = 'CANCELLATION',
    GENERAL = 'GENERAL',
}

registerEnumType(FaqCategoryEnum, { name: 'FaqCategoryEnum' });
