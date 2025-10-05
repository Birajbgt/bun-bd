import { IsArray, IsInt, IsNotEmpty, IsString, ValidateNested, Min, IsNumber } from 'class-validator';
import { Transform, Type } from 'class-transformer';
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
    @Transform(({ value }: { value: string }) => value?.toUpperCase())
    operationAirline: string;
    @Field()
    @IsString()
    @Transform(({ value }: { value: string }) => value?.toUpperCase())
    @IsNotEmpty()
    marketingAirline: string;
    @Field()
    @IsNotEmpty()
    @IsString()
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
    @Min(0)
    adults?: number;
    @Field()
    @IsInt()
    @Min(0)
    children?: number;
    @Field()
    @IsInt()
    @Min(0)
    infants?: number;
    @Field()
    @IsInt()
    @Min(0)
    labour?: number;
    @Field()
    @IsInt()
    @Min(0)
    student?: number;
    @Field()
    @IsString()
    @IsNotEmpty()
    @Transform(({ value }: { value: string }) => value?.toUpperCase())
    cabinCode: string;
    @Field()
    @IsString()
    @IsNotEmpty()
    @Transform(({ value }: { value: string }) => value?.toUpperCase())
    bookingCode: string;
    @Field()
    @IsString()
    @IsNotEmpty()
    @Transform(({ value }: { value: string }) => value?.toUpperCase())
    countryCode: string;
}

@InputType()
export class RevalidateFlightId {
    @Field()
    @IsString()
    @IsNotEmpty()
    hashedKey: string;

    @Field()
    @IsNumber()
    @IsNotEmpty()
    id: number;

    @Field()
    @IsString()
    @IsNotEmpty()
    @Transform(({ value }: { value: string }) => value?.toUpperCase())
    countryCode: string;

    @Field()
    @IsInt()
    @Min(0)
    adults?: number;

    @Field()
    @IsInt()
    @Min(0)
    children?: number;

    @Field()
    @IsInt()
    @Min(0)
    infants?: number;

    @Field()
    @IsInt()
    @Min(0)
    labour?: number;

    @Field()
    @IsInt()
    @Min(0)
    student?: number;
}
