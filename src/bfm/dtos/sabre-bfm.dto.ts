import { Field, Float, Int, ObjectType } from '@nestjs/graphql';
import { segmentDetailsDTO } from '@/bfm/dtos/bfm.dto';
import { MessageDto } from '@/common/dto/bfm.dto';

@ObjectType()
export class SabreBfmRawResponseDto {
    @Field(() => groupedItineraryResponseDto, { nullable: true })
    groupedItineraryResponse!: groupedItineraryResponseDto;
}

@ObjectType()
export class ScheduleDescsDto {
    @Field(() => Int)
    id: number;

    @Field()
    frequency: string;

    @Field(() => Int)
    stopCount: number;

    @Field()
    eTicketable: boolean;

    @Field(() => Int)
    totalMilesFlown: number;

    @Field(() => Int)
    elapsedTime: number;

    @Field(() => DepartureArrivalDto)
    departure: DepartureArrivalDto;

    @Field(() => DepartureArrivalDto)
    arrival: DepartureArrivalDto;

    @Field(() => CarrierDto)
    carrier: CarrierDto;
}
@ObjectType()
export class SurchargeDto {
    @Field(() => Float)
    amount: number;

    @Field()
    currency: string;

    @Field()
    description: string;

    @Field()
    type: string;
}

@ObjectType()
export class SegmentDetailDto {
    @Field()
    stopover: boolean;

    @Field(() => [SurchargeDto], { nullable: true })
    surcharges?: SurchargeDto[];
}

@ObjectType()
export class SegmentDto {
    @Field(() => SegmentDetailDto)
    segment: SegmentDetailDto;
}

@ObjectType()
export class FareComponentDescDto {
    @Field(() => Int)
    id: number;

    @Field()
    governingCarrier: string;

    @Field(() => Float)
    fareAmount: number;

    @Field()
    fareCurrency: string;

    @Field()
    fareBasisCode: string;

    @Field()
    farePassengerType: string;

    @Field(() => Float)
    publishedFareAmount: number;

    @Field()
    publishedFareCurrency: string;

    @Field()
    directionality: string;

    @Field()
    applicablePricingCategories: string;

    @Field()
    vendorCode: string;

    @Field()
    fareTypeBitmap: string;

    @Field()
    fareType: string;

    @Field()
    fareTariff: string;

    @Field()
    fareRule: string;

    @Field()
    cabinCode: string;

    @Field(() => [SegmentDto])
    segments: SegmentDto[];
}

@ObjectType()
export class DepartureArrivalDto {
    @Field()
    airport: string;

    @Field()
    city: string;

    @Field()
    country: string;

    @Field()
    time: string;

    @Field({ nullable: true })
    terminal?: string;

    @Field({ nullable: true })
    dateAdjustment?: string;
}

@ObjectType()
export class CarrierDto {
    @Field()
    marketing: string;

    @Field(() => Int)
    marketingFlightNumber: number;

    @Field()
    operating: string;

    @Field(() => Int)
    operatingFlightNumber: number;

    @Field(() => EquipmentDto)
    equipment: EquipmentDto;
}

@ObjectType()
export class EquipmentDto {
    @Field()
    code: string;

    @Field()
    typeForFirstLeg: string;

    @Field()
    typeForLastLeg: string;
}

@ObjectType()
export class BaggageAllowanceDescDto {
    @Field(() => Int)
    id: number;

    @Field(() => Int, { nullable: true })
    weight?: number;

    @Field({ nullable: true })
    unit?: string;

    @Field(() => Int, { nullable: true })
    pieceCount?: number;

    @Field({ nullable: true })
    description1?: string;

    @Field({ nullable: true })
    description2?: string;
}

@ObjectType()
export class ScheduleRefDto {
    @Field(() => Int)
    ref: number;

    @Field(() => Int, { nullable: true })
    departureDateAdjustment?: number;
}

@ObjectType()
export class LegDescsDto {
    @Field(() => Int)
    id: number;

    @Field(() => Int)
    elapsedTime: number;

    @Field(() => [ScheduleRefDto])
    schedules: ScheduleRefDto[];
}

@ObjectType()
export class legDescriptionsDto {
    @Field()
    departureDate: string;
    @Field()
    departureLocation: string;
    @Field()
    arrivalLocation: string;
}

@ObjectType()
export class groupDescriptionDto {
    @Field(() => [legDescriptionsDto])
    legDescriptions: legDescriptionsDto[];
}
@ObjectType()
export class legsDto {
    @Field()
    ref: number;
}
@ObjectType()
export class totalFareDto {
    @Field(() => Float)
    totalPrice: number;

    @Field(() => Float)
    totalTaxAmount: number;

    @Field()
    currency: string;

    @Field(() => Float)
    baseFareAmount: number;

    @Field()
    baseFareCurrency: string;

    @Field(() => Float)
    constructionAmount: number;

    @Field()
    constructionCurrency: string;

    @Field(() => Float)
    equivalentAmount: number;

    @Field()
    equivalentCurrency: string;
}

@ObjectType()
export class PassengerTotalFareDto {
    @Field(() => Number)
    totalFare: number;

    @Field(() => Number)
    totalTaxAmount: number;

    @Field()
    currency: string;

    @Field(() => Number)
    baseFareAmount: number;

    @Field()
    baseFareCurrency: string;

    @Field(() => Number)
    equivalentAmount: number;

    @Field()
    equivalentCurrency: string;

    @Field(() => Number)
    constructionAmount: number;

    @Field()
    constructionCurrency: string;

    @Field(() => Number)
    exchangeRateOne: number;
}
@ObjectType()
export class segmentDTO {
    @Field(() => segmentDetailsDTO)
    segment: segmentDetailsDTO;
}
@ObjectType()
export class fareComponentsDto {
    @Field()
    ref: number;
    @Field()
    beginAirport: string;
    @Field()
    endAirport: string;
    @Field(() => [segmentDTO])
    segments: segmentDTO[];
}
@ObjectType()
export class baggageInformationDto {
    @Field()
    provisionType: string;

    @Field()
    airlineCode: string;

    @Field(() => [BaggageSegmentDto])
    segments: BaggageSegmentDto[];

    @Field(() => AllowanceRefDto)
    allowance: AllowanceRefDto;
}
@ObjectType()
export class BaggageSegmentDto {
    @Field(() => Int)
    id: number;
}

@ObjectType()
export class AllowanceRefDto {
    @Field(() => Int)
    ref: number;
}

@ObjectType()
export class TaxRefDto {
    @Field(() => Int)
    ref: number;
}

@ObjectType()
export class passengerInfoDto {
    @Field()
    passengerType: string;
    @Field()
    passengerNumber: number;
    @Field()
    nonRefundable: boolean;
    @Field(() => [fareComponentsDto])
    fareComponents: fareComponentsDto[];
    @Field(() => PassengerTotalFareDto)
    passengerTotalFare: PassengerTotalFareDto;
    @Field(() => [baggageInformationDto])
    baggageInformation: baggageInformationDto[];
    @Field(() => [TaxRefDto], { nullable: true })
    taxSummaries?: TaxRefDto[];

    @Field(() => [TaxRefDto], { nullable: true })
    taxes?: TaxRefDto[];
}

@ObjectType()
export class passengerInfoListDto {
    @Field(() => passengerInfoDto)
    passengerInfo: passengerInfoDto;
}

@ObjectType()
export class FareDto {
    @Field()
    lastTicketDate: string;
    @Field()
    lastTicketTime: string;
    @Field()
    governingCarriers: string;
    @Field()
    eTicketable: boolean;
    @Field(() => totalFareDto)
    totalFare: totalFareDto;
    @Field(() => [passengerInfoListDto])
    passengerInfoList: passengerInfoListDto[];
}

@ObjectType()
export class pricingInformationDto {
    @Field()
    pricingSubsource: string;
    @Field()
    distributionModel: number;
    @Field(() => FareDto)
    fare: FareDto;
}
@ObjectType()
export class diversitySwapperDto {
    @Field()
    weighedPrice: number;
}

@ObjectType()
export class itinerariesDto {
    @Field(() => Int)
    id: number;
    @Field()
    pricingSource: string;
    @Field(() => [legsDto])
    legs: legsDto[];
    @Field(() => [pricingInformationDto])
    pricingInformation: pricingInformationDto[];
    @Field(() => diversitySwapperDto)
    diversitySwapper: diversitySwapperDto;
}

@ObjectType()
export class itineraryGroupsDto {
    @Field(() => groupDescriptionDto)
    groupDescription: groupDescriptionDto;
    @Field(() => [itinerariesDto])
    itineraries: itinerariesDto[];
}
@ObjectType()
export class TaxSummaryDescDto {
    @Field(() => Int)
    id: number;

    @Field()
    code: string;

    @Field(() => Float)
    amount: number;

    @Field()
    currency: string;

    @Field({ nullable: true })
    description?: string;

    @Field(() => Float, { nullable: true })
    publishedAmount?: number;

    @Field({ nullable: true })
    publishedCurrency?: string;

    @Field({ nullable: true })
    station?: string;

    @Field({ nullable: true })
    country?: string;
}
@ObjectType()
export class groupedItineraryResponseDto {
    @Field()
    version: string;

    @Field(() => [MessageDto])
    messages: MessageDto[];
    @Field()
    'statistics': {
        itineraryCount: number;
    };
    @Field(() => [ScheduleDescsDto])
    scheduleDescs: ScheduleDescsDto[];

    @Field(() => [FareComponentDescDto])
    fareComponentDescs: FareComponentDescDto[];

    @Field(() => [BaggageAllowanceDescDto])
    baggageAllowanceDescs: BaggageAllowanceDescDto[];

    @Field(() => [LegDescsDto])
    legDescs: LegDescsDto[];

    @Field(() => [TaxSummaryDescDto])
    taxSummaryDescs: TaxSummaryDescDto[];

    @Field(() => [itineraryGroupsDto])
    itineraryGroups: itineraryGroupsDto[];
}
