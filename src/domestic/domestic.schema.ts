import { Field, InputType, ObjectType } from '@nestjs/graphql';
import { IsString, IsNumber, IsOptional, IsEnum, Min, Max } from 'class-validator';

@ObjectType()
export class DomesticSectorDto {
    @Field()
    code: string;
    @Field()
    name: string;
}

@ObjectType()
export class DomesticSectorsResponse {
    @Field()
    success: boolean;
    @Field()
    message: string;
    @Field(() => [DomesticSectorDto])
    data: DomesticSectorDto[];
}

@ObjectType()
export class DomesticFlightDto {
    @Field()
    flightId: string;
    @Field()
    airline: string;
    @Field()
    airlineLogo: string;
    @Field()
    flightNo: string;
    @Field()
    flightDate: string;
    @Field()
    origin: string;
    @Field()
    destination: string;
    @Field()
    departureTime: string;
    @Field()
    arrivalTime: string;
    @Field()
    aircraftType: string;
    @Field()
    currency: string;
    @Field()
    adultFare: number;
    @Field()
    childFare: number;
    @Field()
    infantFare: number;
    @Field()
    resFare: number;
    @Field()
    fuelSurcharge: number;
    @Field()
    tax: number;
    @Field()
    baseFare: number;
    @Field()
    taxFare: number;
    @Field()
    totalFare: number;
    @Field()
    refundable: string;
    @Field()
    freeBaggage: string;
    @Field()
    agencyCommission: number;
    @Field()
    childCommission: number;
}

@ObjectType()
export class DomesticFlightSearchResponse {
    @Field()
    success: boolean;
    @Field()
    message: string;
    @Field(() => [DomesticFlightDto], { nullable: 'items' })
    flights: DomesticFlightDto[];
}

@ObjectType()
export class DomesticBookingResponse {
    @Field()
    success: boolean;
    @Field()
    message: string;
    @Field({ nullable: true })
    pnrId: string;
    @Field({ nullable: true })
    pnrNumber: string;
    @Field({ nullable: true })
    flightId: string;
    @Field({ nullable: true })
    bookingId: string;
    @Field({ nullable: true })
    airline: string;
    @Field({ nullable: true })
    airlineLogo: string;
    @Field({ nullable: true })
    flightNo: string;
    @Field({ nullable: true })
    flightDate: string;
    @Field({ nullable: true })
    departure: string;
    @Field({ nullable: true })
    departureTime: string;
    @Field({ nullable: true })
    arrival: string;
    @Field({ nullable: true })
    arrivalTime: string;
    @Field()
    adultFare: number;
    @Field()
    childFare: number;
    @Field()
    infantFare: number;
    @Field()
    resFare: number;
    @Field()
    fuelSurcharge: number;
    @Field()
    tax: number;
    @Field()
    currency: string;
    @Field()
    totalFare: number;
    @Field({ nullable: true })
    reservationStatus: string;
    @Field({ nullable: true })
    ttlDate: string;
    @Field({ nullable: true })
    ttlTime: string;
}

@ObjectType()
export class DomesticFlightDetailResponse {
    @Field()
    success: boolean;
    @Field()
    message: string;
    @Field(() => DomesticFlightDto, { nullable: true })
    flight: DomesticFlightDto;
}

@ObjectType()
export class DomesticTicketResponse {
    @Field()
    success: boolean;
    @Field()
    message: string;
    @Field({ nullable: true })
    ticketNumber: string;
    @Field({ nullable: true })
    pnrNumber: string;
    @Field({ nullable: true })
    airline: string;
    @Field({ nullable: true })
    title: string;
    @Field({ nullable: true })
    gender: string;
    @Field({ nullable: true })
    firstName: string;
    @Field({ nullable: true })
    lastName: string;
    @Field({ nullable: true })
    paxType: string;
    @Field({ nullable: true })
    nationality: string;
    @Field({ nullable: true })
    issueFrom: string;
    @Field({ nullable: true })
    agencyName: string;
    @Field({ nullable: true })
    issueDate: string;
    @Field({ nullable: true })
    issueBy: string;
    @Field({ nullable: true })
    flightNo: string;
    @Field({ nullable: true })
    flightDate: string;
    @Field({ nullable: true })
    departure: string;
    @Field({ nullable: true })
    flightTime: string;
    @Field({ nullable: true })
    arrival: string;
    @Field({ nullable: true })
    arrivalTime: string;
    @Field({ nullable: true })
    sector: string;
    @Field({ nullable: true })
    classCode: string;
    @Field()
    currency: string;
    @Field()
    fare: number;
    @Field()
    surcharge: number;
    @Field()
    taxCurrency: string;
    @Field()
    tax: number;
    @Field()
    commissionAmount: number;
    @Field({ nullable: true })
    refundable: string;
    @Field({ nullable: true })
    reportingTime: string;
    @Field({ nullable: true })
    freeBaggage: string;
    @Field()
    totalFare: number;
}

// Input Types with Validation

@InputType()
export class DomesticFlightSearchInput {
    @Field()
    @IsString()
    origin: string;

    @Field()
    @IsString()
    destination: string;

    @Field()
    @IsString()
    departureDate: string;

    @Field({ nullable: true })
    @IsOptional()
    @IsString()
    returnDate?: string;

    @Field()
    @IsEnum(['O', 'R'])
    tripType: 'O' | 'R';

    @Field()
    @IsNumber()
    @Min(1)
    @Max(9)
    adult: number;

    @Field()
    @IsNumber()
    @Min(0)
    @Max(9)
    child: number;
}

@InputType()
export class DomesticFlightDetailInput {
    @Field()
    @IsString()
    flightId: string;
}

@InputType()
export class DomesticBookInput {
    @Field()
    @IsString()
    flightId: string;

    @Field({ nullable: true })
    @IsOptional()
    @IsString()
    returnFlightId?: string;

    @Field()
    @IsString()
    contactName: string;

    @Field()
    @IsString()
    contactEmail: string;

    @Field()
    @IsString()
    contactMobile: string;

    @Field({ nullable: true })
    @IsOptional()
    @IsString()
    invoiceParty?: string;

    @Field({ nullable: true })
    @IsOptional()
    @IsString()
    panNo?: string;
}

@InputType()
export class DomesticTicketInput {
    @Field()
    @IsString()
    flightId: string;

    @Field({ nullable: true })
    @IsOptional()
    @IsString()
    returnFlightId?: string;

    @Field()
    @IsString()
    contactName: string;

    @Field()
    @IsString()
    contactEmail: string;

    @Field()
    @IsString()
    contactMobile: string;

    @Field(() => [DomesticPassengerInput], { nullable: true })
    @IsOptional()
    passengers?: DomesticPassengerInput[];

    @Field({ nullable: true })
    @IsOptional()
    @IsString()
    invoiceParty?: string;

    @Field({ nullable: true })
    @IsOptional()
    @IsString()
    panNo?: string;
}

@InputType()
export class DomesticPassengerInput {
    @Field()
    @IsEnum(['ADULT', 'CHILD', 'INFANT'])
    paxType: 'ADULT' | 'CHILD' | 'INFANT';

    @Field()
    @IsString()
    title: string;

    @Field()
    @IsEnum(['M', 'F'])
    gender: 'M' | 'F';

    @Field()
    @IsString()
    firstName: string;

    @Field()
    @IsString()
    lastName: string;

    @Field()
    @IsString()
    nationality: string;

    @Field({ nullable: true })
    @IsOptional()
    @IsString()
    dateOfBirth?: string;

    @Field({ nullable: true })
    @IsOptional()
    @IsString()
    passportNumber?: string;

    @Field({ nullable: true })
    @IsOptional()
    @IsString()
    passportExpiry?: string;
}
