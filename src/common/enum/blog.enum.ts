import { registerEnumType } from '@nestjs/graphql';

export enum BlogCategory {
    FLIGHT_BOOKING_MANUAL = 'FLIGHT BOOKING MANUAL',
    TRAVEL_BULLETIN = 'TRAVEL BULLETIN',
    BLOGS = 'BLOGS',
}

registerEnumType(BlogCategory, { name: 'BlogCategory' });
