import { IsArray, IsNumber, IsOptional, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class SegmentDto {
    @IsString()
    originLocation: string;

    @IsString()
    destinationLocation: string;

    @IsString()
    departureDateTime: string;
}

export class RevalidateRequestDto {
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => SegmentDto)
    query: SegmentDto[];
}

export class ScheduleDto {
    @IsString()
    operating_code: string;

    @IsString()
    marketing_code: string;

    @IsString()
    departure_airport: string;

    @IsString()
    arrival_airport: string;

    @IsString()
    departure_date: string;

    @IsString()
    arrival_date: string;
}

export class ItineraryLegDescDto {
    @IsString()
    departure_location: string;

    @IsString()
    arrival_location: string;

    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => ScheduleDto)
    schedules: ScheduleDto[];
}

export class PassengerInfoDto {
    @IsString()
    passenger_type: string;

    @IsNumber()
    base_fare: number;

    @IsNumber()
    total_fare: number;
}

export class FareDetailsDto {
    @IsString()
    currency: string;

    @IsNumber()
    total_fare: number;
}

export class ItineraryDto {
    @IsString()
    gds: string;

    @IsString()
    origin_code: string;

    @IsString()
    destination_code: string;

    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => ItineraryLegDescDto)
    itinerary_leg_descs: ItineraryLegDescDto[];

    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => PassengerInfoDto)
    passenger_infos: PassengerInfoDto[];

    @ValidateNested()
    @Type(() => FareDetailsDto)
    fare_details: FareDetailsDto;
}


export class LegDescriptionDto {
    @IsString()
    origin: string;

    @IsString()
    destination: string;

    @IsString()
    departureDate: string;

}


export class RevalidateResponseDto {
    @IsNumber()
    statistics: number;

    @IsOptional()
    @IsArray()
    messages?: string[];

    @ValidateNested()
    @Type(() => LegDescriptionDto)
    LegDescription: LegDescriptionDto;

    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => ItineraryDto)
    sortedItineraries: ItineraryDto[];
}
