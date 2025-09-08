import { Field, ObjectType } from '@nestjs/graphql';
import { CreatePassengerNameRecordRSDto, WarningDto } from '@/pnr/dtos/sabre-pnr-response.dto';
import { IsArray, IsNumber, IsOptional, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

@ObjectType()
export class PnrErrorResponseDto {
    @Field()
    @IsString()
    success: false;

    @Field()
    @IsString()
    status: string;

    @Field(() => [WarningDto], { nullable: true })
    message?: WarningDto[];
}

export class FlightDetailDto {
    @IsString()
    airline: string;

    @IsString()
    flightNumber: string;

    @IsString()
    departureAirport: string;

    @IsString()
    departureTerminal: string;

    @IsString()
    departureDateTime: string;

    @IsString()
    arrivalAirport: string;

    @IsString()
    arrivalTerminal: string;

    @IsString()
    arrivalDateTime: string;

    @IsString()
    cabinClass: string;

    @IsString()
    aircraft: string;

    @IsNumber()
    distance: number;

    @IsString()
    duration: string;

    @IsString()
    mealCode: string;
}

export class FareTotalDto {
    @IsOptional()
    @IsArray()
    TotalFare?: any[];

    @IsOptional()
    Taxes?: any;

    @IsString()
    PassengerType: string;

    @IsString()
    passengerQuantity: string;
}

export class TotalPriceDto {
    @IsNumber()
    baseFare: number;
    @IsNumber()
    equivFare: number;
    @IsNumber()
    taxes: number;
    @IsNumber()
    totalFare: number;
}

@ObjectType()
export class PnrSuccessResponseDto {
    @Field()
    @IsString()
    success: true;

    @Field()
    @IsString()
    pnrId: string;

    @Field(() => [FlightDetailDto])
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => FlightDetailDto)
    segment: FlightDetailDto[];

    @Field(() => [String], { nullable: true })
    @IsArray()
    @IsOptional()
    baggageDetails?: string[];

    @Field(() => [FareTotalDto])
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => FareTotalDto)
    price: FareTotalDto[];

    @Field(() => CreatePassengerNameRecordRSDto, { nullable: true })
    @IsOptional()
    data?: CreatePassengerNameRecordRSDto;

    @Field(() => TotalPriceDto)
    totalPrice: TotalPriceDto;
    @Field({ nullable: true })
    lastTicketingDate: number;
}
