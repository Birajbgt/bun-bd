import { Field, ObjectType } from '@nestjs/graphql';
import { LinksDto } from '@/pnr/dtos/sabre-pnr-response.dto';

@ObjectType()
export class ApplicationSuccessDto {
    @Field()
    timeStamp: string;
}

@ObjectType()
export class WarningMessageDto {
    @Field({ nullable: true })
    code?: string;
    @Field()
    content: string;
}

@ObjectType()
export class SystemSpecificResultsDto {
    @Field(() => [WarningMessageDto])
    Message: WarningMessageDto[];
}

@ObjectType()
export class ApplicationWarningDto {
    @Field()
    type: string;

    @Field()
    timeStamp: string;

    @Field(() => [SystemSpecificResultsDto])
    SystemSpecificResults: SystemSpecificResultsDto[];
}

@ObjectType()
export class ApplicationResultsDto {
    @Field()
    status: string;

    @Field(() => [ApplicationSuccessDto])
    Success: ApplicationSuccessDto[];

    @Field(() => [ApplicationWarningDto], { nullable: true })
    Warning?: ApplicationWarningDto[];
}

@ObjectType()
export class ReservationDto {
    @Field()
    content: string;
}

@ObjectType()
export class TotalAmountDto {
    @Field()
    currencyCode: string;

    @Field()
    decimalPlace: number;

    @Field()
    content: string;
}

@ObjectType()
export class SummaryDto {
    @Field()
    DocumentNumber: string;

    @Field()
    LocalIssueDateTime: string;

    @Field()
    DocumentType: string;

    @Field()
    IssuingLocation: string;

    @Field(() => ReservationDto)
    Reservation: ReservationDto;

    @Field()
    FirstName: string;

    @Field({ nullable: true })
    MiddleName: string;

    @Field()
    LastName: string;

    @Field(() => TotalAmountDto)
    TotalAmount: TotalAmountDto;
}

@ObjectType()
export class AirTicketRSDto {
    @Field(() => ApplicationResultsDto)
    ApplicationResults: ApplicationResultsDto;

    @Field(() => [SummaryDto])
    Summary: SummaryDto[];
}

@ObjectType()
export class SabreAirTicketResponseDto {
    @Field(() => AirTicketRSDto)
    AirTicketRS: AirTicketRSDto;

    @Field(() => [LinksDto])
    Links: LinksDto[];
}
