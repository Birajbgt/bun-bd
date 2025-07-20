import { IsArray, IsInt, IsNotEmpty, IsString, ValidateNested, Min, IsNumber } from 'class-validator';
import { Type } from 'class-transformer';
import { Field, InputType } from '@nestjs/graphql';

@InputType()
export class FlightDetailsDto {
    @Field()
    @IsString()
    departureDateTime: string;
    @Field()
    @IsString()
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
    @IsNumber()
    @IsNotEmpty()
    flightNumber: number;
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
