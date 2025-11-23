import { registerEnumType } from '@nestjs/graphql';

export enum BlogCategory {
    FLIGHT_BOOKING_MANUAL = 'FLIGHT_BOOKING_MANUAL',
    TRAVEL_BULLETIN = 'TRAVEL_BULLETIN',
    BLOGS = 'BLOGS',
}

registerEnumType(BlogCategory, { name: 'BlogCategory' });
