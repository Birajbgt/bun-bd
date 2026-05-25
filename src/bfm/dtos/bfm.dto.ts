import { Field, ObjectType } from '@nestjs/graphql';
import { MessageDto } from '@/common/dto/bfm.dto';

@ObjectType()
export class TaxInfoDto {
    @Field()
    code: string;
    @Field()
    amount: number;
    @Field()
    currency: string;
    @Field({ nullable: true })
    description?: string;
}
@ObjectType()
export class PassengerInfoDto {
    @Field() passengerType: string;
    @Field() passengerNumber: number;
    @Field() cabinCode: string;
    @Field() bookingCode: string;
    @Field() mealCode: string;
    @Field() nonRefundable: boolean;
    @Field() currency: string;
    @Field() baseFare: number;
    @Field() taxFare: number;
    @Field() totalFare: number;
    @Field(() => [TaxInfoDto])
    taxes: TaxInfoDto[];

    @Field(() => [BaggageInfoDto])
    baggageInfo: BaggageInfoDto[];

    @Field(() => [segmentDetailsDTO])
    segmentDetails: segmentDetailsDTO[];
}

@ObjectType()
export class BaggageInfoDto {
    @Field() provisionType: string;
    @Field() airlineCode: string;
    @Field({ nullable: true }) weight?: number;
    @Field() unit: string;
}
@ObjectType()
export class segmentDetailsDTO {
    @Field() bookingCode: string;

    @Field() cabinCode: string;

    @Field() mealCode: string;

    @Field() seatsAvailable: number;

    @Field(() => Boolean, { nullable: true })
    availabilityBreak?: boolean | null;
}

@ObjectType()
export class FareDetailDto {
    @Field() currency: string;
    @Field() baseFare: number;
    @Field() taxFare: number;
    @Field() totalFare: number;
}

@ObjectType()
export class ScheduleDto {
    @Field() ref: string;
    @Field() operatingCode: string;
    @Field() marketingCode: string;
    @Field() flightNumber: number;
    @Field() departureAirport: string;
    @Field() departureCity: string;
    @Field() departureCountry: string;
    @Field() departureDate: string;
    @Field() departureTime: string;
    @Field() departureTerminal: string;
    @Field() arrivalAirport: string;
    @Field() arrivalCity: string;
    @Field() arrivalCountry: string;
    @Field() departureAirportLocation: string;
    @Field() arrivalAirportLocation: string;
    @Field() arrivalDate: string;
    @Field() arrivalTime: string;
    @Field() arrivalTerminal: string;
    @Field() elapsedTime: number;
    @Field() totalMiles: number;
    @Field() dateAdjustment: number;
}

@ObjectType()
export class ItineraryLegDescDto {
    @Field() departureLocation: string;
    @Field() departureDateTime: string;
    @Field() arrivalLocation: string;
    @Field() arrivalDateTime: string;
}

@ObjectType()
export class SortedItineraryDto {
    @Field() id: number;
    @Field() gds: string;
    @Field() destinationCode: string;
    @Field() originCode: string;
    @Field() departureDate: string;
    @Field() arrivalDate: string;
    @Field() ticketDate: string;
    @Field() ticketTime: string;
    @Field() departureTime: string;
    @Field() arrivalTime: string;
    @Field() totalStops: number;
    @Field() airlineCode: string;
    @Field() airlineName: string;
    @Field() airlineLogo: string;
    @Field() nonRefundable: boolean;
    @Field() totalSeats: number;

    @Field(() => [[ScheduleDto]])
    schedules: ScheduleDto[][];

    @Field(() => [PassengerInfoDto])
    passengerInfos: PassengerInfoDto[];

    @Field(() => FareDetailDto)
    fareDetails: FareDetailDto;

    @Field(() => [ItineraryLegDescDto])
    itineraryLegDescs: ItineraryLegDescDto[];
}
@ObjectType()
export class LegDescriptionDto {
    @Field() DepartureDate: string;
    @Field() DepartureLocation: string;
    @Field() ArrivalLocation: string;
}

@ObjectType()
export class Airlines {
    @Field()
    name: string;
    @Field()
    logo: string;
    @Field()
    code: string;
}

@ObjectType()
export class GroupedItineraryResponseDto {
    @Field() statistics: number;

    @Field(() => [MessageDto])
    messages: MessageDto[];

    @Field(() => LegDescriptionDto)
    LegDescription: LegDescriptionDto;

    @Field(() => [SortedItineraryDto])
    sortedItineraries: SortedItineraryDto[];

    @Field(() => Number, { nullable: true })
    minPrice?: number | null;

    @Field(() => Number, { nullable: true })
    maxPrice?: number | null;

    @Field(() => [Airlines], { nullable: true })
    airlines?: Airlines[];
}

@ObjectType()
export class BFMResponse {
    @Field(() => GroupedItineraryResponseDto, { nullable: true })
    data: GroupedItineraryResponseDto;
    @Field({ nullable: true })
    hashKey: string;
}
