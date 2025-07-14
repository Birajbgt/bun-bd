import { Field, ObjectType } from '@nestjs/graphql';
import { Type } from 'class-transformer';
import { IsArray, ValidateNested, IsString } from 'class-validator';

@ObjectType()
export class MessageDto {
    @Field()
    @IsString()
    text: string;

    @Field()
    @IsString()
    code: string;
}

@ObjectType()
export class StatisticsDto {
    @Field()
    itineraryCount: number;
}

@ObjectType()
export class ScheduleDescDto {
    @Field()
    @IsString()
    id: string;

    @Field()
    @IsString()
    departure: string;

    @Field()
    @IsString()
    arrival: string;

    // Add more fields as needed
}

@ObjectType()
export class TaxDescDto {
    @Field()
    @IsString()
    code: string;

    @Field()
    @IsString()
    amount: string;

    // Extend with other fields
}

@ObjectType()
export class TaxSummaryDescDto {
    @Field()
    @IsString()
    totalTax: string;

    // Extend with other fields
}

@ObjectType()
export class ObFeeDescDto {
    @Field()
    @IsString()
    feeCode: string;

    @Field()
    @IsString()
    amount: string;
}

@ObjectType()
export class FareComponentDescDto {
    @Field()
    @IsString()
    id: string;

    @Field()
    @IsString()
    amount: string;

    // Add other relevant fields
}

@ObjectType()
export class BaggageAllowanceDescDto {
    @Field()
    @IsString()
    pieceCount: string;

    // Extend with other fields
}

@ObjectType()
export class LegDescDto {
    @Field()
    @IsString()
    id: string;

    @Field()
    @IsString()
    origin: string;

    @Field()
    @IsString()
    destination: string;

    // Add more fields
}

@ObjectType()
export class ItineraryGroupDto {
    @Field()
    @IsString()
    groupId: string;

    @Field(() => [String])
    @IsArray()
    itineraryIds: string[];
}

@ObjectType()
export class GroupedItineraryResponseDto {
    @Field()
    @IsString()
    version: string;

    @Field(() => [MessageDto])
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => MessageDto)
    messages: MessageDto[];

    @Field(() => StatisticsDto)
    @Type(() => StatisticsDto)
    statistics: StatisticsDto;

    @Field(() => [ScheduleDescDto])
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => ScheduleDescDto)
    scheduleDescs: ScheduleDescDto[];

    @Field(() => [TaxDescDto])
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => TaxDescDto)
    taxDescs: TaxDescDto[];

    @Field(() => [TaxSummaryDescDto])
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => TaxSummaryDescDto)
    taxSummaryDescs: TaxSummaryDescDto[];

    @Field(() => [ObFeeDescDto])
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => ObFeeDescDto)
    obFeeDescs: ObFeeDescDto[];

    @Field(() => [FareComponentDescDto])
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => FareComponentDescDto)
    fareComponentDescs: FareComponentDescDto[];

    @Field(() => [BaggageAllowanceDescDto])
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => BaggageAllowanceDescDto)
    baggageAllowanceDescs: BaggageAllowanceDescDto[];

    @Field(() => [LegDescDto])
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => LegDescDto)
    legDescs: LegDescDto[];

    @Field(() => [ItineraryGroupDto])
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => ItineraryGroupDto)
    itineraryGroups: ItineraryGroupDto[];
}
