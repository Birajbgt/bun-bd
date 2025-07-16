import { IsArray, IsInt, IsNotEmpty, IsString, ValidateNested, IsISO8601, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { Field, InputType } from '@nestjs/graphql';

@InputType()
export class FlightDetailsDto {
    @Field()
    @IsISO8601()
    departureDateTime: string;

    @Field()
    @IsISO8601()
    arrivalDateTime: string;
    @Field()
    @IsString()
    @IsNotEmpty()
    originLocation: string;
    @Field()
    @IsString()
    @IsNotEmpty()
    destinationLocation: string;
    @Field()
    @IsString()
    @IsNotEmpty()
    operationAirline: string;
    @Field()
    @IsString()
    @IsNotEmpty()
    marketingAirline: string;
    @Field()
    @IsString()
    @IsNotEmpty()
    flightNumber: string;
}
@InputType()
export class RevalidateDto {
    @Field(() => [FlightDetailsDto])
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => FlightDetailsDto)
    query: FlightDetailsDto[];
    @Field()
    @IsInt()
    @Min(1)
    seatRequested: number;
    @Field()
    @IsInt()
    @Min(0)
    adults: number;
    @Field()
    @IsInt()
    @Min(0)
    children: number;
    @Field()
    @IsInt()
    @Min(0)
    infants: number;
}
