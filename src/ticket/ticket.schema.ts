import { InputType, Field, ObjectType } from '@nestjs/graphql';
import { IsEmail, IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { CommonResponse } from '@/common/schemas/common.schema';

@InputType()
export class Ticket {
    @Field()
    @IsString()
    PNR_Id: string;
}

@InputType()
export class MailTicket {
    @Field(() => String)
    @IsNotEmpty()
    @IsEmail()
    @MaxLength(255)
    email: string;
    @Field()
    @IsString()
    PNR_Id: string;
}
@ObjectType()
export class TicketResponse {
    @Field()
    ticketNumber: string;
    @Field()
    firstName: string;
    @Field()
    lastName: string;
    @Field({ nullable: true })
    middleName: string;
}

export interface AgencyDetails {
    agencyName: string;
    agencyLogoUrl?: string;
    email: string;
    phone: string;
    address: string;
}

export type CleanedTicket = {
    ticketNumber: string;
    localIssueDateTime: string;
    firstName: string;
    middleName?: string | null;
    lastName: string;
    currencyCode: string;
    totalAmount: number;
};

export type CleanedFlightDetail = {
    segmentNumber: number;
    departureAirport: string;
    arrivalAirport: string;
    departureDateTime: string;
    arrivalDateTime: string;
    marketingAirline: string;
    flightNumber: string;
    bookingCode?: string | null;
    cabinCode?: string | null;
    mealCode?: string | null;
    seatsAvailable?: number | null;
};

export type CleanedContactDetail = {
    name: string;
    email: string;
    phone: string;
};

@ObjectType()
export class TicketDetailsResponseDto {
    @Field(() => [Object], { nullable: true })
    tickets: CleanedTicket[] | null;

    @Field(() => [Object], { nullable: true })
    flightDetails: CleanedFlightDetail[] | null;

    @Field(() => Object, { nullable: true })
    baggage: Record<string, any> | null;

    @Field(() => [Object], { nullable: true })
    contactDetails: CleanedContactDetail[] | null;

    @Field(() => Object, { nullable: true })
    agencyDetails: AgencyDetails | null;
}

@ObjectType()
export class TicketUrlResponse extends CommonResponse {
    @Field()
    ticketUrl: string;

    @Field()
    invoiceUrl: string;

    @Field()
    pnrNumber: string;

    @Field()
    airPnrNumber: string;

    @Field()
    pnrId: string;
}
