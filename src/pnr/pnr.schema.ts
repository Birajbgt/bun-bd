import { InputType, Field, ObjectType, Int } from '@nestjs/graphql';
import {
    IsOptional,
    IsString,
    IsEmail,
    IsDateString,
    IsIn,
    IsNumber,
    IsNotEmpty,
    IsEnum,
    ValidateNested,
    Length,
    IsMobilePhone,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { PassengerType, PnrStatus, TicketStatus, TripType } from '@/common/enum/pnr.enum';
import { WarningDto } from '@/pnr/dtos/sabre-pnr-response.dto';
import { NoDuplicatePassengers, ValidatePassengerAge } from '@/common/validator/passenger.validator';
import { CommonResponse, PaginationResponse } from '@/common/schemas/common.schema';
import { GraphQLJSONObject } from 'graphql-type-json';
import { TicketResponse } from '@/ticket/ticket.schema';
import { SettlementEntity } from '@/settlement/settlement.entity';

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
    @ValidatePassengerAge()
    dob: string;

    @Field()
    @IsIn(['M', 'F', 'U'])
    gender: 'M' | 'F' | 'U';

    @Field()
    @IsString()
    @Transform(({ value }: { value: string }) => value?.toUpperCase())
    @Length(2, 2)
    nationality: string;

    @Field()
    @IsString()
    passportNumber: string;

    @Field()
    @IsString()
    @Transform(({ value }: { value: string }) => value?.toUpperCase())
    @Length(2, 2)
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
export class GuestUser {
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

    @Field(() => String)
    @IsNotEmpty()
    @IsMobilePhone()
    phone: string;
}
@ObjectType()
export class CreatorDto {
    @Field()
    id: string;
    @Field()
    firstName: string;
    @Field()
    lastName: string;
    @Field({ nullable: true })
    middleName: string;
    @Field({ nullable: true })
    agencyId: string;
    @Field({ nullable: true })
    agencyName: string;
}
@ObjectType()
export class UserCreatorDto {
    @Field()
    id: string;
    @Field()
    firstName: string;
    @Field()
    lastName: string;
    @Field({ nullable: true })
    middleName: string;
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

@InputType()
export class UpdateBookingStatusRequest {
    @Field()
    @IsString()
    PNR_Id: string;

    @Field(() => TicketStatus)
    @IsEnum(TicketStatus)
    ticketStatus: TicketStatus;
}
@InputType()
export class UpdateSellingPriceRequest {
    @Field()
    @IsString()
    PNR_Id: string;

    @Field()
    @IsNumber()
    sellingPrice: number;
}

@ObjectType()
export class CreatePnrOutput {
    success: boolean | null;

    warning?: WarningDto[] | null;

    transaction?: TransactionOutput | null;

    message?: string | null;

    ttlTime?: number | null;

    accessToken?: string | null;

    refreshToken?: string | null;
}

@ObjectType()
export class TransactionOutput {
    @IsString()
    transactionCurrency: string;
    @IsNumber()
    transactionAmount: number;
    @IsString()
    context: string;
    @IsString()
    contextId: string;
    @IsString()
    transactionType: string;
}

@ObjectType()
export class PassengerDto {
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
    airline: string;

    @Field()
    flightNumber: string;

    @Field()
    departureAirport: string;

    @Field()
    departureAirportName: string;

    @Field()
    departureTerminal: string;

    @Field()
    arrivalAirport: string;

    @Field()
    arrivalAirportName: string;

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
    pnrPrice: number;

    @Field()
    discount: string;

    @Field()
    bookingPrice: string;

    @Field({ nullable: true })
    sellingPrice?: string;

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
export class CommonPnrResponseDto {
    @Field()
    id: string;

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

    @Field(() => [TicketResponse], { nullable: true })
    tickets: TicketResponse[];

    @Field(() => SettlementEntity, { nullable: true })
    settlement: SettlementEntity;

    @Field({ nullable: true })
    airlinePnrNumber: string;

    @Field(() => TicketStatus, { nullable: true })
    ticketStatus: TicketStatus;
}

@ObjectType()
export class UserPnrResponseDto extends CommonPnrResponseDto {
    @Field(() => PriceDto)
    price: PriceDto;

    @Field(() => GraphQLJSONObject)
    baggageDetails: { [key: string]: { checkInBaggage: string; cabinBaggage: string } };
    @Field(() => UserCreatorDto)
    creator: UserCreatorDto;
}

@ObjectType()
export class AgentPnrResponseDto extends CommonPnrResponseDto {
    @Field(() => PriceDto)
    price: PriceDto;

    @Field(() => GraphQLJSONObject)
    baggageDetails: { [key: string]: { checkInBaggage: string; cabinBaggage: string } };
    @Field(() => [Taxes])
    taxes: Taxes[];

    @Field(() => CreatorDto)
    creator: CreatorDto;
}

@ObjectType()
export class TaxBreakdownCodeDto {
    @Field()
    TaxPaid: boolean;

    @Field()
    content: string;
}

@ObjectType()
export class TaxDto {
    @Field()
    Amount: string;

    @Field({ nullable: true })
    TaxCode?: string;
}

@ObjectType()
export class Taxes {
    @Field()
    PassengerType: string;
    @Field()
    PassengerQuantity: string;
    @Field(() => TaxDto)
    Tax: TaxDto;

    @Field(() => [TaxBreakdownCodeDto])
    TaxBreakdownCode: TaxBreakdownCodeDto[];
}

@ObjectType()
export class BaseFareDto {
    @Field()
    Amount: string;
}

@ObjectType()
export class EquivFareDto {
    @Field()
    Amount: string;
}

@ObjectType()
export class TotalFareAmountDto {
    @Field()
    Amount: string;
}

@ObjectType()
export class TotalFareDto {
    @Field(() => Taxes)
    Taxes: Taxes;

    @Field(() => BaseFareDto)
    BaseFare: BaseFareDto;

    @Field(() => EquivFareDto)
    EquivFare: EquivFareDto;

    @Field(() => TotalFareAmountDto)
    TotalFare: TotalFareAmountDto;
}

@ObjectType()
export class CalculationDto {
    @Field(() => Int)
    perPassengerTotal: number;

    @Field(() => Int)
    perPassengerTotalWithMarkup: number;
}

@ObjectType()
export class PnrResponseOutput extends PaginationResponse {
    @Field(() => [UserPnrResponseDto])
    pnr?: UserPnrResponseDto[];
}

@ObjectType()
export class AgentPnrResponseOutput extends PaginationResponse {
    @Field(() => [AgentPnrResponseDto])
    pnr?: AgentPnrResponseDto[];
}

@ObjectType()
export class AgencyPnrResponseOutput extends PaginationResponse {
    @Field(() => [AgencyPnrResponseDto])
    pnr?: AgencyPnrResponseDto[];
}

@ObjectType()
export class AgencyPnrResponseDto extends CommonPnrResponseDto {
    @Field(() => AgencyPriceDto)
    price: AgencyPriceDto;

    @Field(() => GraphQLJSONObject)
    baggageDetails: { [key: string]: { checkInBaggage: string; cabinBaggage: string } };
    @Field(() => [Taxes])
    taxes: Taxes[];

    @Field(() => CreatorDto)
    creator: CreatorDto;
}

@ObjectType()
export class AdminPnrResponseOutput extends PaginationResponse {
    @Field(() => [AdminPnrResponseDto])
    pnr?: AdminPnrResponseDto[];
}
@ObjectType()
export class AdminPnrResponseOutputById extends CommonResponse {
    @Field(() => [AdminPnrResponseDto])
    pnr?: AdminPnrResponseDto[];
}

@ObjectType()
export class AdminPnrResponseDto extends CommonPnrResponseDto {
    @Field(() => AdminPriceDto, { nullable: true })
    price: AdminPriceDto;

    @Field(() => GraphQLJSONObject)
    baggageDetails: { [key: string]: { checkInBaggage: string; cabinBaggage: string } };
    @Field(() => [AdminTaxes])
    taxes: AdminTaxes[];

    @Field(() => CreatorDto)
    creator: CreatorDto;

    @Field(() => String, { nullable: true })
    givenTtl: number;

    @Field(() => String, { nullable: true })
    lastTicketingDate: number;
}

@ObjectType()
export class AdminTaxes {
    @Field(() => TotalFareDto)
    TotalFare: TotalFareDto;
    @Field()
    PassengerType: string;
    @Field()
    PassengerQuantity: string;
    @Field(() => CalculationDto)
    calculations: CalculationDto;

    @Field()
    totalAdminMarkupForThisPaxType: number;
    @Field()
    totalAgencyMarkupForThisPaxType: number;
    @Field(() => TaxDto)
    Tax: TaxDto;

    @Field(() => [TaxBreakdownCodeDto])
    TaxBreakdownCode: TaxBreakdownCodeDto[];
}

@InputType()
export class Filter {
    @Field(() => PnrStatus, { nullable: true })
    @IsOptional()
    status?: PnrStatus;

    @Field(() => String, { nullable: true })
    @IsOptional()
    pnrId?: string;

    @Field(() => Number, { nullable: true })
    @IsOptional()
    createdAt?: number;

    @Field(() => Boolean, { nullable: true })
    @IsOptional()
    paymentStatus?: boolean;

    @Field(() => Number, { nullable: true })
    @IsOptional()
    departureDate?: number;

    @Field(() => String, { nullable: true })
    @IsOptional()
    issuer?: string;
}
