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
