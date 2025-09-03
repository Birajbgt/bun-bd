import { InputType, Field, ObjectType } from '@nestjs/graphql';
import {
    IsOptional,
    IsString,
    IsEmail,
    IsDateString,
    IsIn,
    IsNumber,
    IsNotEmpty,
    IsEnum,
    IsBoolean,
    ValidateNested,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { PassengerType, TripType } from '@/common/enum/pnr.enum';
import { WarningDto } from '@/pnr/dtos/sabre-pnr-response.dto';
import { NoDuplicatePassengers } from '@/common/validator/passenger.validator';
import { CommonResponse } from '@/common/schemas/common.schema';

@InputType()
export class PassengerInput {
    @Field()
    @IsString()
    firstName: string;

    @Field({ nullable: true })
    @IsString()
    @IsOptional()
    middleName?: string;

    @Field()
    @IsString()
    lastName: string;

    @Field()
    @IsDateString()
    dob: string;

    @Field()
    @IsIn(['M', 'F', 'U'])
    gender: 'M' | 'F' | 'U';

    @Field()
    @IsString()
    @Transform(({ value }: { value: string }) => value?.toUpperCase())
    nationality: string;

    @Field()
    @IsString()
    passportNumber: string;

    @Field()
    @IsString()
    passportIssueCountry: string;

    @Field()
    @IsDateString()
    passportExpiry: string;

    @Field(() => PassengerType)
    @IsEnum(PassengerType)
    passengerType: PassengerType;
}

@InputType()
export class PnrSegmentInput {
    @Field()
    @IsString()
    @Transform(({ value }: { value: string }) => value?.toUpperCase())
    origin: string;

    @Field()
    @IsString()
    @Transform(({ value }: { value: string }) => value?.toUpperCase())
    destination: string;

    @Field()
    @IsDateString()
    departureDateTime: string;

    @Field()
    @IsDateString()
    arrivalDateTime: string;

    @Field()
    @IsString()
    flightNumber: string;

    @Field()
    @IsString()
    @Transform(({ value }: { value: string }) => value?.toUpperCase())
    bookingCode: string;

    @Field()
    @IsString()
    @Transform(({ value }: { value: string }) => value?.toUpperCase())
    cabinCode: string;

    @Field()
    @IsString()
    @Transform(({ value }: { value: string }) => value?.toUpperCase())
    marketingAirline: string;
}

@InputType()
export class ContactPerson {
    @Field()
    @IsString()
    firstName: string;

    @Field({ nullable: true })
    @IsString()
    @IsOptional()
    middleName?: string;

    @Field()
    @IsString()
    lastName: string;

    @Field()
    @IsEmail()
    email: string;

    @Field()
    @IsString()
    phone: string;
}

@ObjectType()
@InputType()
export class Price {
    @Field()
    @IsString()
    currency: string;

    @Field()
    @IsNumber()
    amount: number;
}

@InputType()
export class CreatePnrInput {
    @Field(() => [PassengerInput])
    @IsNotEmpty()
    @ValidateNested({ each: true })
    @Type(() => PassengerInput)
    @NoDuplicatePassengers({ message: 'Duplicate passengers are not allowed' })
    passengers: PassengerInput[];

    @Field(() => [PnrSegmentInput])
    @IsNotEmpty()
    segments: PnrSegmentInput[];

    @Field(() => ContactPerson)
    @IsNotEmpty()
    contactPerson: ContactPerson;

    @Field(() => Price)
    @IsNotEmpty()
    price: Price;

    @Field(() => TripType)
    @IsEnum(TripType)
    tripType: TripType;
}

@ObjectType()
export class CreatePnrOutput {
    @IsBoolean()
    success: boolean;

    warning?: WarningDto[];

    @IsString()
    pnrId?: string;

    message?: string;
}


@ObjectType()
export class PassengerDto {
    @Field()
    createdAt: string;

    @Field()
    updatedAt: string;

    @Field()
    pnrId: string;

    @Field()
    firstName: string;

    @Field({ nullable: true })
    middleName?: string;

    @Field()
    lastName: string;

    @Field()
    passengerType: string;

    @Field()
    gender: string;

    @Field()
    dateOfBirth: string;

    @Field()
    nationality: string;

    @Field()
    passportNumber: string;

    @Field()
    passportExpire: string;
}

@ObjectType()
export class FlightDto {
    @Field()
    createdAt: string;

    @Field()
    pnrId: string;

    @Field()
    airline: string;

    @Field()
    flightNumber: string;

    @Field()
    departureAirport: string;

    @Field()
    departureTerminal: string;

    @Field()
    arrivalAirport: string;

    @Field()
    arrivalTerminal: string;

    @Field()
    departureTime: string;

    @Field()
    arrivalTime: string;

    @Field()
    aircraftType: string;

    @Field()
    bookingClass: string;

    @Field()
    cabinClass: string;

    @Field()
    mealCode: string;

    @Field()
    distance: string;

    @Field()
    duration: string;
}

@ObjectType()
export class ContactDetailsDto {
    @Field()
    createdAt: string;

    @Field()
    updatedAt: string;

    @Field()
    pnrId: string;

    @Field()
    firstName: string;

    @Field({ nullable: true })
    middleName?: string;

    @Field()
    lastName: string;

    @Field()
    phone: string;

    @Field()
    email: string;
}

@ObjectType()
export class PriceDto {
    @Field()
    bookingPrice: string;

    @Field()
    currency: string;
}

@ObjectType()
export class AdminPriceDto {
    @Field()
    adminMarkupPrice: string;

    @Field()
    agencyMarkupPrice: string;

    @Field()
    discount: string;

    @Field()
    bookingPrice: string;

    @Field()
    currency: string;
}

@ObjectType()
export class AgencyPriceDto {
    @Field()
    agencyMarkupPrice: string;

    @Field()
    bookingPrice: string;

    @Field()
    currency: string;
}

@ObjectType()
export class BaggageDetailInnerDto {
    @Field(() => [String])
    baggageData: string[];
}

@ObjectType()
export class BaggageDetailsDto {
    @Field()
    createdAt: string;

    @Field()
    updatedAt: string;

    @Field()
    pnrId: string;

    @Field(() => BaggageDetailInnerDto)
    detail: BaggageDetailInnerDto;
}

@ObjectType()
export class PnrResponseDto {
    @Field()
    createdAt: string;

    @Field()
    updatedAt: string;

    @Field()
    bookedByType: string;

    @Field()
    bookedById: string;

    @Field()
    isPaid: boolean;

    @Field()
    status: string;

    @Field()
    pnrNumber: string;

    @Field()
    tripType: string;

    @Field(() => [PassengerDto])
    passengers: PassengerDto[];

    @Field(() => [FlightDto])
    flights: FlightDto[];

    @Field(() => ContactDetailsDto)
    contactDetails: ContactDetailsDto;

    @Field(() => PriceDto)
    price: PriceDto;

    @Field(() => [BaggageDetailsDto])
    baggageDetails: BaggageDetailsDto[];
}

@ObjectType()
export class PnrResponseOutput extends CommonResponse {
    @Field(() => [PnrResponseDto])
    pnr?: PnrResponseDto[];
}
