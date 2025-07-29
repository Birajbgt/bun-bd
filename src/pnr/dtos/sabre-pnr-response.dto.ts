import { Field, ObjectType } from '@nestjs/graphql';
import { PassengerTypeQuantity } from '@/common/dto/bfm.dto';

@ObjectType()
export class SabrePnrResponseDto {
    @Field(() => CreatePassengerNameRecordRSDto)
    CreatePassengerNameRecordRS: CreatePassengerNameRecordRSDto;

    @Field(() => [LinksDto])
    Links: LinksDto[];
}
export class LinksDto {
    @Field()
    rel: string;
    @Field()
    href: string;
}

@ObjectType()
export class ItineraryRefDto {
    @Field()
    ID: string;
}
@ObjectType()
export class MessageDto {
    @Field()
    code: string;

    @Field()
    content: string;
}

@ObjectType()
export class SystemSpecificResultDto {
    @Field(() => [MessageDto])
    Message: MessageDto[];
}

@ObjectType()
export class WarningDto {
    @Field()
    type: string;

    @Field()
    timeStamp: string;

    @Field(() => [SystemSpecificResultDto])
    SystemSpecificResults: SystemSpecificResultDto[];
}

@ObjectType()
export class SuccessDto {
    @Field()
    timeStamp: string;
}
@ObjectType()
export class ErrorDto {
    @Field()
    type: string;

    @Field()
    timeStamp: string;

    @Field(() => [SystemSpecificResultDto])
    SystemSpecificResults: SystemSpecificResultDto[];
}

@ObjectType()
export class ApplicationResultsDto {
    @Field()
    status: string;

    @Field(() => [SuccessDto], { nullable: true })
    Success: SuccessDto[];

    @Field(() => [WarningDto], { nullable: true })
    Warning?: WarningDto[];

    @Field(() => [ErrorDto], { nullable: true })
    Error?: ErrorDto[];
}

@ObjectType()
export class LocationCodeDto {
    @Field()
    LocationCode: string;
}

@ObjectType()
export class MarketingAirlineDto {
    @Field()
    Code: string;

    @Field()
    FlightNumber: string;
}

@ObjectType()
export class FlightSegmentDto {
    @Field()
    ArrivalDateTime: string;

    @Field()
    DepartureDateTime: string;

    @Field()
    eTicket: boolean;

    @Field()
    FlightNumber: string;

    @Field()
    NumberInParty: string;

    @Field()
    ResBookDesigCode: string;

    @Field()
    Status: string;

    @Field(() => LocationCodeDto)
    DestinationLocation: LocationCodeDto;

    @Field(() => MarketingAirlineDto)
    MarketingAirline: MarketingAirlineDto;

    @Field(() => LocationCodeDto)
    OriginLocation: LocationCodeDto;
}

@ObjectType()
export class OriginDestinationOptionDto {
    @Field(() => [FlightSegmentDto])
    FlightSegment: FlightSegmentDto[];
}

@ObjectType()
export class AirBookDto {
    @Field(() => OriginDestinationOptionDto)
    OriginDestinationOption: OriginDestinationOptionDto;
}
@ObjectType()
export class PriceQuoteDto {
    @Field(() => PriceComparisonDto)
    PriceComparison: PriceComparisonDto;

    @Field(() => PricedItineraryDto)
    PriceQuote: PricedItineraryDto;
}

@ObjectType()
export class PriceComparisonDto {
    @Field()
    AmountReturned: string;

    @Field()
    AmountSpecified: string;
}

@ObjectType()
export class ItineraryPricingDto {
    @Field()
    AlternativePricing: boolean;
    @Field()
    CurrencyCode: string;
    @Field()
    MultiTicket: boolean;
    @Field()
    TotalAmount: string;
    @Field(() => [AirItineraryPricingInfoDto])
    AirItineraryPricingInfo: AirItineraryPricingInfoDto[];
}

@ObjectType()
export class SubCodeForAllowanceDto {
    @Field()
    RPH: number;

    @Field()
    content: string;
}

@ObjectType()
export class SubCodeInfoDto {
    @Field({ nullable: true })
    SubCodeForChargesOthers?: string;

    @Field(() => [SubCodeForAllowanceDto], { nullable: true })
    SubCodeForAllowance?: SubCodeForAllowanceDto[];
}

@ObjectType()
export class WeightLimitDto {
    @Field()
    Units: string;

    @Field()
    content: string;
}

@ObjectType()
export class AssociationFieldDto {
    @Field()
    RPH: number;

    @Field()
    content: string;
}

@ObjectType()
export class LocationAssociationDto {
    @Field()
    RPH: number;

    @Field()
    LocationCode: string;
}

@ObjectType()
export class AssociationsDto {
    @Field(() => [AssociationFieldDto])
    CarrierCode: AssociationFieldDto[];

    @Field()
    CountForSegmentAssociatedID: string;

    @Field(() => [AssociationFieldDto])
    DepartureDate: AssociationFieldDto[];

    @Field(() => [LocationAssociationDto])
    DestinationLocation: LocationAssociationDto[];

    @Field(() => [AssociationFieldDto])
    FlightNumber: AssociationFieldDto[];

    @Field(() => [LocationAssociationDto])
    OriginLocation: LocationAssociationDto[];

    @Field(() => [AssociationFieldDto])
    PNR_Segment: AssociationFieldDto[];

    @Field(() => [AssociationFieldDto])
    ResBookDesigCode: AssociationFieldDto[];

    @Field(() => [AssociationFieldDto])
    StatusCode: AssociationFieldDto[];
}

@ObjectType()
export class BaggageProvisionDto {
    @Field()
    RPH: string;

    @Field(() => AssociationsDto)
    Associations: AssociationsDto;

    @Field()
    CarrierWhoseBaggageProvisionsApply: string;

    @Field()
    ProvisionType: string;

    @Field(() => SubCodeInfoDto)
    SubCodeInfo: SubCodeInfoDto;

    @Field(() => WeightLimitDto)
    WeightLimit: WeightLimitDto;

    @Field({ nullable: true })
    NumPiecesBDI?: string;

    @Field(() => [String], { nullable: true })
    NumPiecesITR?: string[];
}

@ObjectType()
export class FareCalculationDto {
    @Field()
    Text: string;
}

@ObjectType()
export class SurchargeDto {
    @Field()
    Ind: string;

    @Field()
    Type: string;

    @Field()
    content: string;
}

@ObjectType()
export class FareBasisDto {
    @Field()
    Code: string;

    @Field()
    FareAmount: string;

    @Field()
    FarePassengerType: string;

    @Field()
    FareType: string;

    @Field()
    FilingCarrier: string;

    @Field()
    GlobalInd: string;

    @Field()
    TripTypeInd: string;

    @Field()
    Market: string;

    @Field()
    Cabin: string;
}

@ObjectType()
export class BranchDto {
    @Field()
    PCC: string;

    @Field()
    FirstJointCarrier: string;
}

@ObjectType()
export class DepartureDto {
    @Field()
    CityCode: string;

    @Field()
    AirportCode: string;

    @Field()
    AirlineCode: string;

    @Field()
    GenericInd: string;

    @Field()
    ArrivalCityCode: string;

    @Field()
    ArrivalAirportCode: string;
}

@ObjectType()
export class FareCalculationBreakdownDto {
    @Field(() => BranchDto)
    Branch: BranchDto;

    @Field(() => DepartureDto)
    Departure: DepartureDto;

    @Field(() => FareBasisDto)
    FareBasis: FareBasisDto;

    @Field()
    FreeBaggageAllowance: string;

    @Field(() => [String])
    RuleCategoryIndicator: string[];

    @Field(() => [SurchargeDto])
    Surcharges: SurchargeDto[];
}

@ObjectType()
export class PtcFareBasisDto {
    @Field()
    Code: string;

    @Field()
    FareAmount: string;

    @Field()
    FarePassengerType: string;

    @Field()
    FareType: string;

    @Field()
    FilingCarrier: string;

    @Field()
    GlobalInd: string;

    @Field()
    Market: string;
}

@ObjectType()
export class PtcSurchargeDto {
    @Field()
    Ind: string;

    @Field()
    Type: string;

    @Field()
    content: string;
}

@ObjectType()
export class PtcFareBreakdownDto {
    @Field()
    Cabin: string;

    @Field(() => PtcFareBasisDto)
    FareBasis: PtcFareBasisDto;

    @Field()
    FreeBaggageAllowance: string;

    @Field(() => [PtcSurchargeDto])
    Surcharges: PtcSurchargeDto[];
}

@ObjectType()
export class AirItineraryPricingInfoDto {
    @Field()
    SolutionSequenceNmbr: string;
    @Field(() => PassengerTypeQuantity)
    PassengerTypeQuantity: PassengerTypeQuantity;
    @Field(() => [BaggageProvisionDto])
    BaggageProvisions: BaggageProvisionDto[];

    @Field(() => FareCalculationDto)
    FareCalculation: FareCalculationDto;

    @Field(() => [FareCalculationBreakdownDto])
    FareCalculationBreakdown: FareCalculationBreakdownDto[];
    @Field(() => ItinTotalFareDto)
    ItinTotalFare: ItinTotalFareDto;

    @Field(() => [PtcFareBreakdownDto])
    PTC_FareBreakdown: PtcFareBreakdownDto[];
}

@ObjectType()
export class BaseFareDto {
    @Field()
    Amount: string;

    @Field()
    CurrencyCode: string;
}

@ObjectType()
export class ConstructionDto {
    @Field()
    Amount: string;

    @Field()
    CurrencyCode: string;

    @Field()
    RateOfExchange: string;
}

@ObjectType()
export class EndorsementsDto {
    @Field(() => [String])
    Text: string[];
}

@ObjectType()
export class NonUSDOTDisclosureDto {
    @Field(() => [String])
    Text: string[];
}

@ObjectType()
export class BaggageInfoDto {
    @Field(() => NonUSDOTDisclosureDto)
    NonUS_DOT_Disclosure: NonUSDOTDisclosureDto;
}

@ObjectType()
export class TaxDto {
    @Field()
    Amount: string;

    @Field()
    TaxCode: string;

    @Field()
    TaxName: string;

    @Field()
    TicketingTaxCode: string;
}

@ObjectType()
export class TaxesDto {
    @Field()
    TotalAmount: string;

    @Field(() => [TaxDto])
    Tax: TaxDto[];
}

@ObjectType()
export class TotalFareDto {
    @Field()
    Amount: string;

    @Field()
    CurrencyCode: string;
}

@ObjectType()
export class ItinTotalFareDto {
    @Field()
    NonRefundableInd: string;

    @Field(() => BaggageInfoDto)
    BaggageInfo: BaggageInfoDto;

    @Field(() => BaseFareDto)
    BaseFare: BaseFareDto;

    @Field(() => ConstructionDto)
    Construction: ConstructionDto;

    @Field(() => EndorsementsDto)
    Endorsements: EndorsementsDto;

    @Field(() => BaseFareDto)
    EquivFare: BaseFareDto;

    @Field(() => TaxesDto)
    Taxes: TaxesDto;

    @Field(() => TotalFareDto)
    TotalFare: TotalFareDto;
}

@ObjectType()
export class PricedItineraryDto {
    @Field(() => MiscInformationDto)
    MiscInformation: MiscInformationDto;

    @Field(() => ItineraryPricingDto)
    PricedItinerary: ItineraryPricingDto;
}
@ObjectType()
export class MiscInformationDto {
    @Field(() => BaggageInfDto)
    BaggageInfo: BaggageInfDto;

    @Field(() => [HeaderInformationDto])
    HeaderInformation: HeaderInformationDto[];

    @Field(() => [SolutionInformationDto])
    SolutionInformation: SolutionInformationDto[];
}
@ObjectType()
export class BaggageInfDto {
    @Field(() => [SubCodePropertiesDto])
    SubCodeProperties: SubCodePropertiesDto[];
}
@ObjectType()
export class SubCodePropertiesDto {
    @Field()
    SolutionSequenceNmbr: number;

    @Field()
    RPH: number;

    @Field()
    AncillaryFeeGroupCode: string;

    @Field()
    CommercialNameofBaggageItemType: string;

    @Field()
    EMD_Type: string;

    @Field()
    ExtendedSubCodeKey: string;
}
@ObjectType()
export class HeaderInformationDto {
    @Field()
    SolutionSequenceNmbr: string;

    @Field()
    DepartureDate: string;

    @Field()
    LastTicketingDate: string;

    @Field(() => [String])
    Text: string[];

    @Field(() => ValidatingCarrierDto)
    ValidatingCarrier: ValidatingCarrierDto;
}

@ObjectType()
export class ValidatingCarrierDto {
    @Field()
    Code: string;
}
@ObjectType()
export class SolutionInformationDto {
    @Field()
    SolutionSequenceNmbr: string;

    @Field()
    BaseFareCurrencyCode: string;

    @Field()
    CurrencyCode: string;

    @Field()
    GrandTotalBaseFareAmount: string;

    @Field()
    GrandTotalEquivFareAmount: string;

    @Field()
    GrandTotalTaxes: string;

    @Field()
    TotalAmount: string;
}

export class CreatePassengerNameRecordRSDto {
    @Field(() => ApplicationResultsDto)
    ApplicationResults: ApplicationResultsDto;
    @Field(() => ItineraryRefDto)
    ItineraryRef: ItineraryRefDto;
    @Field(() => AirBookDto)
    AirBook: AirBookDto;
    @Field(() => [PriceQuoteDto])
    AirPrice: PriceQuoteDto[];
    @Field()
    TravelItineraryRead: string;
}
