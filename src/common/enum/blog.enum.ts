import { registerEnumType } from '@nestjs/graphql';

export enum BlogCategory {
    FLIGHT_BOOKING_MANUAL = 'FLIGHT_BOOKING_MANUAL',
    TRAVEL_BULLETIN = 'TRAVEL_BULLETIN',
    BLOGS = 'BLOGS',
    VISA = 'VISA',
    VEHICLE = 'VEHICLE',
    CAR_RENT = 'CAR_RENT',
    FLIGHT_INFO = 'FLIGHT_INFO',
    TICKET_PRICE = 'TICKET_PRICE',
}

registerEnumType(BlogCategory, { name: 'BlogCategory' });
