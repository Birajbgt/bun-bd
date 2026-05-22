import { Field, ObjectType } from '@nestjs/graphql';
import { PassengerTypeQuantity } from '@/common/dto/bfm.dto';
import { IsArray, IsNumber, IsOptional, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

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

    @Field({ nullable: true })
    AirExtras?: boolean;

    @Field({ nullable: true })
    InhibitCode?: string;

    @Field({ nullable: true })
    PartitionID?: string;

    @Field({ nullable: true })
    PrimeHostID?: string;

    @Field(() => [String], { nullable: true })
    Header?: string[];

    @Field(() => ItineraryRefSourceDto, { nullable: true })
    Source?: ItineraryRefSourceDto;
}

@ObjectType()
export class ItineraryRefSourceDto {
    @Field({ nullable: true })
    AAA_PseudoCityCode?: string;

    @Field({ nullable: true })
    CreateDateTime?: string;

    @Field({ nullable: true })
    CreationAgent?: string;

    @Field({ nullable: true })
    HomePseudoCityCode?: string;

    @Field({ nullable: true })
    PseudoCityCode?: string;

    @Field({ nullable: true })
    ReceivedFrom?: string;

    @Field({ nullable: true })
    LastUpdateDateTime?: string;

    @Field({ nullable: true })
    SequenceNumber?: string;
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
    TaxName?: string;

    @Field()
    TicketingTaxCode?: string;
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

@ObjectType()
export class TravelItineraryReadDto {
    @Field()
    TravelItinerary: TravelItineraryDto;
}
@ObjectType()
export class AddressLineDto {
    @Field()
    Id: string;

    @Field()
    type: string;

    @Field()
    content: string;
}

@ObjectType()
export class AddressDto {
    @Field(() => [AddressLineDto])
    AddressLine: AddressLineDto[];
}

@ObjectType()
export class ContactNumberDto {
    @Field()
    LocationCode: string;

    @Field()
    Phone: string;

    @Field()
    RPH: string;

    @Field()
    Id: string;
}

@ObjectType()
export class ContactNumbersDto {
    @Field(() => [ContactNumberDto])
    ContactNumber: ContactNumberDto[];
}

@ObjectType()
export class PaymentTextDto {
    @Field()
    content: string;
}

@ObjectType()
export class PaymentFormDto {
    @Field()
    RPH: string;

    @Field()
    Id: string;

    @Field(() => [PaymentTextDto])
    Text: PaymentTextDto[];
}

@ObjectType()
export class PaymentDto {
    @Field(() => [PaymentFormDto])
    Form: PaymentFormDto[];
}

@ObjectType()
export class PaymentInfoDto {
    @Field(() => PaymentDto)
    Payment: PaymentDto;
}

export class LocationDto {
    @IsOptional()
    @IsString()
    LocationCode?: string;

    @IsOptional()
    @IsString()
    Terminal?: string;

    @IsOptional()
    @IsString()
    TerminalCode?: string;
}

export class EquipmentDto {
    @IsOptional()
    @IsString()
    AirEquipType?: string;
}

export class AirlineDto {
    @IsOptional()
    @IsString()
    Code?: string;

    @IsOptional()
    @IsString()
    FlightNumber?: string;

    @IsOptional()
    @IsString()
    ResBookDesigCode?: string;

    @IsOptional()
    @IsString()
    Banner?: string;
}

export class CabinDto {
    @IsOptional()
    @IsString()
    Code?: string;

    @IsOptional()
    @IsString()
    SabreCode?: string;

    @IsOptional()
    @IsString()
    Name?: string;

    @IsOptional()
    @IsString()
    ShortName?: string;

    @IsOptional()
    @IsString()
    Lang?: string;
}

export class MealDto {
    @IsOptional()
    @IsString()
    Code?: string;
}

export class cabinDto {
    @IsOptional()
    @IsString()
    code?: string;

    @IsOptional()
    @IsString()
    sabreCode?: string;

    @IsOptional()
    @IsString()
    name?: string;

    @IsOptional()
    @IsString()
    shortName?: string;

    @IsOptional()
    @IsString()
    lang?: string;
}

export class FlightSegmentDto {
    @IsOptional() @IsNumber() AirMilesFlown?: number;
    @IsOptional() @IsString() ArrivalDateTime?: string;
    @IsOptional() @IsString() DayOfWeekInd?: string;
    @IsOptional() @IsString() DepartureDateTime?: string;
    @IsOptional() @IsString() SegmentBookedDate?: string;
    @IsOptional() @IsString() ElapsedTime?: string;
    @IsOptional() eTicket?: boolean;
    @IsOptional() @IsString() FlightNumber?: string;
    @IsOptional() @IsString() NumberInParty?: string;
    @IsOptional() @IsString() ResBookDesigCode?: string;
    @IsOptional() @IsString() SegmentNumber?: string;
    @IsOptional() SmokingAllowed?: boolean;
    @IsOptional() SpecialMeal?: boolean;
    @IsOptional() @IsString() Status?: string;
    @IsOptional() @IsString() StopQuantity?: string;
    @IsOptional() IsPast?: boolean;
    @IsOptional() CodeShare?: boolean;
    @IsOptional() @IsString() Id?: string;

    @ValidateNested() @Type(() => LocationDto) @IsOptional() DestinationLocation?: LocationDto;
    @ValidateNested() @Type(() => LocationDto) @IsOptional() OriginLocation?: LocationDto;
    @ValidateNested() @Type(() => EquipmentDto) @IsOptional() Equipment?: EquipmentDto;
    @ValidateNested() @Type(() => AirlineDto) @IsOptional() MarketingAirline?: AirlineDto;
    @ValidateNested({ each: true }) @Type(() => AirlineDto) @IsOptional() OperatingAirline?: AirlineDto[];
    @ValidateNested() @Type(() => AirlineDto) @IsOptional() OperatingAirlinePricing?: AirlineDto;
    @ValidateNested() @Type(() => AirlineDto) @IsOptional() DisclosureCarrier?: AirlineDto;
    @ValidateNested() @Type(() => CabinDto) @IsOptional() Cabin?: CabinDto;
    @ValidateNested({ each: true }) @Type(() => MealDto) @IsOptional() Meal?: MealDto[];

    @IsOptional()
    SupplierRef?: {
        ID?: string;
    };

    @IsOptional() @IsString() UpdatedArrivalTime?: string;
    @IsOptional() @IsString() UpdatedDepartureTime?: string;
}

export class AirProductDto {
    @IsOptional() sequence?: number;
    @IsOptional() segmentAssociationId?: number;

    @IsOptional() @IsString() DepartureAirport?: string;
    @IsOptional() @IsString() DepartureTerminalName?: string;
    @IsOptional() @IsString() DepartureTerminalCode?: string;
    @IsOptional() @IsString() ArrivalAirport?: string;
    @IsOptional() @IsString() ArrivalTerminalName?: string;
    @IsOptional() @IsString() ArrivalTerminalCode?: string;

    @IsOptional() @IsString() EquipmentType?: string;
    @IsOptional() @IsString() MarketingAirlineCode?: string;
    @IsOptional() @IsString() MarketingFlightNumber?: string;
    @IsOptional() @IsString() MarketingClassOfService?: string;
    @IsOptional() @IsString() FlightNumber?: string;
    @IsOptional() @IsString() ClassOfService?: string;
    @IsOptional() @IsString() ActionCode?: string;
    @IsOptional() @IsString() SegmentBookedDate?: string;

    @IsOptional() @IsString() DepartureDateTime?: string;
    @IsOptional() @IsString() ArrivalDateTime?: string;

    @IsOptional() NumberInParty?: number;
    @IsOptional() inBoundConnection?: boolean;
    @IsOptional() outBoundConnection?: boolean;
    @IsOptional() Eticket?: boolean;
    @IsOptional() ScheduleChangeIndicator?: boolean;

    @IsOptional() ElapsedTime?: number;
    @IsOptional() AirMilesFlown?: number;

    @IsOptional()
    Cabin?: cabinDto;

    @IsOptional()
    MealCode?: string[];

    @IsOptional()
    DisclosureCarrier?: AirlineDto;

    @IsOptional()
    AirlineRefId?: string;
}

export class ProductDetailsDto {
    @IsOptional() @IsString() productCategory?: string;

    @IsOptional()
    ProductName?: {
        type?: string;
        content?: string;
    };

    @ValidateNested()
    @Type(() => AirProductDto)
    @IsOptional()
    Air?: AirProductDto;
}

export class ProductDto {
    @ValidateNested()
    @Type(() => ProductDetailsDto)
    @IsOptional()
    ProductDetails?: ProductDetailsDto;
}

export class itemDto {
    @IsOptional()
    @IsString()
    RPH?: string;

    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => FlightSegmentDto)
    @IsOptional()
    FlightSegment?: FlightSegmentDto[];

    @ValidateNested()
    @Type(() => ProductDto)
    @IsOptional()
    Product?: ProductDto;
}

@ObjectType()
export class PersonNameDto {
    @Field()
    WithInfant: string;

    @Field()
    NameNumber: string;

    @Field()
    PassengerType: string;

    @Field()
    RPH: string;

    @Field()
    elementId: string;

    @Field()
    GivenName: string;

    @Field()
    Surname: string;
}

@ObjectType()
export class ReservationItemsDto {
    @Field(() => [itemDto])
    Item: itemDto[];
}
@ObjectType()
export class AmountDto {
    @Field()
    Amount: number;
}

@ObjectType()
export class TaxsDto {
    @Field(() => AmountDto)
    Tax: AmountDto;
}

@ObjectType()
export class PriceQuoteTotalsDto {
    @Field(() => AmountDto)
    BaseFare: AmountDto;

    @Field(() => AmountDto)
    EquivFare: AmountDto;

    @Field(() => TaxsDto)
    Taxes: TaxsDto;

    @Field(() => AmountDto)
    TotalFare: AmountDto;
}

@ObjectType()
export class TicketingDto {
    @Field()
    RPH: string;
    @Field()
    TicketTimeLimit: string;
}

@ObjectType()
export class ResponseHeaderDto {
    @Field(() => [String])
    Text: string[];
}

@ObjectType()
export class PriceQuotePlusDto {
    @Field()
    DomesticIntlInd: string;

    @Field()
    PricingStatus: string;

    @Field()
    VerifyFareCalc: boolean;

    @Field()
    ItineraryChanged: boolean;

    @Field()
    ManualFare: boolean;

    @Field()
    NegotiatedFare: boolean;

    @Field()
    SystemIndicator: string;

    @Field()
    NUCSuppresion: boolean;

    @Field()
    SubjToGovtApproval: boolean;

    @Field()
    IT_BT_Fare: string;

    @Field()
    DisplayOnly: boolean;

    @Field()
    DiscountAmount: string;

    @Field(() => PassengerInfoDto)
    PassengerInfo: PassengerInfoDto;

    @Field(() => TicketingInstructionsInfoDto)
    TicketingInstructionsInfo: TicketingInstructionsInfoDto;
}
@ObjectType()
export class PassengerInfoDto {
    @Field()
    PassengerType: string;

    @Field(() => [PassengerDataDto])
    PassengerData: PassengerDataDto[];
}
@ObjectType()
export class TicketingInstructionsInfoDto {}

@ObjectType()
export class PassengerDataDto {
    @Field()
    NameNumber: string;

    @Field()
    content: string;
}

@ObjectType()
export class PricedItinerary {
    @Field()
    DisplayOnly: boolean;

    @Field()
    InputMessage: string;

    @Field()
    RPH: string;

    @Field()
    StatusCode: string;

    @Field()
    TaxExempt: boolean;

    @Field()
    ValidatingCarrier: string;

    @Field()
    StoredDateTime: string;

    @Field(() => AirItineraryPricingInfo)
    AirItineraryPricingInfo: AirItineraryPricingInfo;
}
@ObjectType()
export class AirItineraryPricingInfo {
    @Field(() => [ItinTotalFare])
    ItinTotalFare: ItinTotalFare[];

    @Field(() => [PassengerTypeQuantity])
    PassengerTypeQuantity: PassengerTypeQuantity[];

    @Field(() => [PTCFareBreakdownDto])
    PTC_FareBreakdown: PTCFareBreakdownDto[];
}
@ObjectType()
export class PTCFareBreakdownDto {
    @Field(() => Endorsements)
    Endorsements: Endorsements;

    @Field(() => [FareBasisCodeDto])
    FareBasis: FareBasisCodeDto[];

    @Field(() => FareCalculation)
    FareCalculation: FareCalculation;

    @Field()
    FareSource: string;

    @Field(() => [FlightSegment])
    FlightSegment: FlightSegment[];

    @Field(() => [FareComponentDto])
    FareComponent: FareComponentDto[];
}
@ObjectType()
export class FareComponentDto {
    @Field()
    FareBasisCode: string;

    @Field()
    FareDirectionality: string;

    @Field()
    Amount: string;

    @Field()
    TicketDesignator: string;

    @Field()
    GoverningCarrier: string;

    @Field()
    FareComponentNumber: string;

    @Field(() => Location)
    Location: Location;

    @Field(() => DatesDto)
    Dates: DatesDto;

    @Field(() => FlightSegmentNumbersDto)
    FlightSegmentNumbers: FlightSegmentNumbersDto;
}

@ObjectType()
export class Location {
    @Field()
    Origin: string;

    @Field()
    Destination: string;
}

@ObjectType()
export class DatesDto {
    @Field()
    DepartureDateTime: string;

    @Field()
    ArrivalDateTime: string;
}

@ObjectType()
export class FlightSegmentNumbersDto {
    @Field(() => [String])
    FlightSegmentNumber: string[];
}

@ObjectType()
export class Endorsements {
    @Field(() => [EndorsementDto])
    Endorsement: EndorsementDto[];
}
@ObjectType()
export class FlightSegment {
    @Field({ nullable: true })
    ConnectionInd?: string;

    @Field({ nullable: true })
    DepartureDateTime?: string;

    @Field({ nullable: true })
    FlightNumber?: string;

    @Field({ nullable: true })
    ResBookDesigCode?: string;

    @Field({ nullable: true })
    SegmentNumber?: string;

    @Field({ nullable: true })
    Status?: string;

    @Field(() => BaggageAllowanceDto, { nullable: true })
    BaggageAllowance?: BaggageAllowanceDto;

    @Field(() => FareBasisCodeDto, { nullable: true })
    FareBasis?: FareBasisCodeDto;

    @Field(() => MarketingAirlineDto, { nullable: true })
    MarketingAirline?: MarketingAirlineDto;

    @Field(() => OriginLocationDto)
    OriginLocation: OriginLocationDto;

    @Field(() => ValidityDatesDto, { nullable: true })
    ValidityDates?: ValidityDatesDto;
}

@ObjectType()
export class BaggageAllowanceDto {
    @Field()
    Number: string;
}

@ObjectType()
export class MarketingAirlineDto {
    @Field()
    Code: string;

    @Field()
    FlightNumber: string;
}

@ObjectType()
export class OriginLocationDto {
    @Field()
    LocationCode: string;
}

@ObjectType()
export class ValidityDatesDto {
    @Field()
    NotValidBefore: string;

    @Field()
    NotValidAfter: string;
}

@ObjectType()
export class EndorsementDto {
    @Field()
    type: string;

    @Field()
    Text: string;
}

@ObjectType()
export class FareBasisCodeDto {
    @Field()
    Code: string;
}

@ObjectType()
export class FareCalculation {
    @Field(() => [String])
    Text: string[];
}

@ObjectType()
export class ItinTotalFare {
    @Field(() => FareAmountWithCurrencyDto)
    BaseFare: FareAmountWithCurrencyDto;

    @Field(() => FareAmountWithCurrencyDto)
    EquivFare: FareAmountWithCurrencyDto;

    @Field(() => TaxesWithBreakdownDto)
    Taxes: TaxesWithBreakdownDto;

    @Field(() => FareAmountWithCurrencyDto)
    TotalFare: FareAmountWithCurrencyDto;

    @Field(() => TotalsDto)
    Totals: TotalsDto;
}

@ObjectType()
export class TaxesWithBreakdownDto {
    @Field(() => TaxDto)
    Tax: TaxDto;

    @Field(() => [TaxBreakdownCodeDto])
    TaxBreakdownCode: TaxBreakdownCodeDto[];
}

@ObjectType()
export class TaxBreakdownCodeDto {
    @Field()
    TaxPaid: boolean;

    @Field()
    content: string;
}

@ObjectType()
export class FareAmountWithCurrencyDto {
    @Field()
    Amount: string;

    @Field()
    CurrencyCode: string;
}

@ObjectType()
export class TotalsDto {
    @Field(() => FareAmountDto)
    BaseFare: FareAmountDto;

    @Field(() => FareAmountDto)
    EquivFare: FareAmountDto;

    @Field(() => FareAmountDto)
    TotalFare: FareAmountDto;

    @Field(() => TaxesDto)
    Taxes: TaxesDto;
}

@ObjectType()
export class FareAmountDto {
    @Field()
    Amount: string;
}
@ObjectType()
export class PriceQuote {
    @Field()
    RPH: string;

    @Field(() => MiscInformationDto)
    MiscInformation: MiscInformationDto;

    @Field(() => [PricedItinerary])
    PricedItinerary: PricedItinerary[];

    @Field(() => ResponseHeaderDto)
    ResponseHeader: ResponseHeaderDto;

    @Field(() => PriceQuotePlusDto)
    PriceQuotePlus: PriceQuotePlusDto;
}

@ObjectType()
export class ItineraryPriceDto {
    @Field(() => [PriceQuote])
    PriceQuote: PriceQuote[];
    @Field(() => PriceQuoteTotalsDto)
    PriceQuoteTotals: PriceQuoteTotalsDto;
}

@ObjectType()
export class ItineraryInfoDto {
    @Field(() => ItineraryPriceDto)
    ItineraryPricing: ItineraryPriceDto;

    @Field(() => ReservationItemsDto)
    ReservationItems: ReservationItemsDto;
    @Field(() => [TicketingDto])
    Ticketing: TicketingDto[];
}
@ObjectType()
export class CustomerInfoDto {
    @Field(() => AddressDto)
    Address: AddressDto;

    @Field(() => ContactNumbersDto)
    ContactNumbers: ContactNumbersDto;

    @Field(() => PaymentInfoDto)
    PaymentInfo: PaymentInfoDto;

    @Field(() => [PersonNameDto])
    PersonName: PersonNameDto[];
}
@ObjectType()
export class TravelItineraryDto {
    @Field(() => CustomerInfoDto)
    CustomerInfo: CustomerInfoDto;

    @Field(() => ItineraryInfoDto)
    ItineraryInfo: ItineraryInfoDto;

    @Field(() => ItineraryRefDto)
    ItineraryRef: ItineraryRefDto;

    @Field({ nullable: true })
    SpecialServiceInfo?: string;

    @Field({ nullable: true })
    OpenReservationElements?: string;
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
    TravelItineraryRead: TravelItineraryReadDto;
}
