import { Field, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class PassengerInfoDto {
    @Field() passenger_type: string;
    @Field() passenger_number: number;
    @Field() cabin_code: string;
    @Field() seatsAvailable: number;
    @Field() booking_code: string;
    @Field() meal_code: string;
    @Field() nonrefundable: string;
    @Field() currency: string;
    @Field() fare_basis_code: string;
    @Field() base_fare: number;
    @Field() tax_fare: number;
    @Field() total_fare: number;

    @Field(() => [BaggageInfoDto])
    baggage_info: BaggageInfoDto[];
}

@ObjectType()
export class BaggageInfoDto {
    @Field() provisionType: string;
    @Field() airlineCode: string;
    @Field({ nullable: true }) weight?: number;
    @Field() unit: string;
}

@ObjectType()
export class FareDetailDto {
    @Field() currency: string;
    @Field() base_fare: number;
    @Field() tax_fare: number;
    @Field() total_fare: number;
}

@ObjectType()
export class ScheduleDto {
    @Field() ref: string;
    @Field() operating_code: string;
    @Field() marketing_code: string;
    @Field() flight_number: number;
    @Field() departure_airport: string;
    @Field() departure_city: string;
    @Field() departure_country: string;
    @Field() departure_date: string;
    @Field() departure_time: string;
    @Field() departure_terminal: string;
    @Field() arrival_airport: string;
    @Field() arrival_city: string;
    @Field() arrival_country: string;
    @Field() arrival_date: string;
    @Field() arrival_time: string;
    @Field() arrival_terminal: string;
    @Field() elapsed_time: number;
    @Field() total_miles: number;
    @Field() date_adjustment: number;
}

@ObjectType()
export class ItineraryLegDescDto {
    @Field() departure_location: string;
    @Field() departure_datetime: string;
    @Field() arrival_location: string;
    @Field() arrival_datetime: string;
}

@ObjectType()
export class SortedItineraryDto {
    @Field() gds: string;
    @Field() destination_code: string;
    @Field() origin_code: string;
    @Field() departure_date: string;
    @Field() arrival_date: string;
    @Field() ticketdate: string;
    @Field() tickettime: string;
    @Field() departure_time: string;
    @Field() arrival_time: string;
    @Field() total_stop: number;
    @Field() flight_duration: number;
    @Field() layover_time: string;
    @Field() airline_code: string;
    @Field() airline_name: string;
    @Field() airline_logo: string;
    @Field() nonrefundable: boolean;
    @Field() total_seats: number;

    @Field(() => [ScheduleDto])
    schedules: ScheduleDto[];

    @Field(() => [PassengerInfoDto])
    passenger_infos: PassengerInfoDto[];

    @Field(() => FareDetailDto)
    fare_details: FareDetailDto;

    @Field(() => [ItineraryLegDescDto])
    itinerary_leg_descs: ItineraryLegDescDto[];
}
@ObjectType()
export class LegDescriptionDto {
    @Field() DepartureDate: string;
    @Field() DepartureLocation: string;
    @Field() ArrivalLocation: string;
}


@ObjectType()
export class GroupedItineraryResponseDto {
    @Field() Statistics: number;

    @Field(() => LegDescriptionDto)
    LegDescription: LegDescriptionDto;

    @Field(() => [SortedItineraryDto])
    sortedItineraries: SortedItineraryDto[];
}
