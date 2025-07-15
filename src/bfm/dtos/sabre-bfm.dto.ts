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
    version: string;

    @Field(() => [MessageDto])
    messages: MessageDto[];

    @Field(() => StatisticsDto)
    statistics: StatisticsDto;

    @Field(() => [ScheduleDescDto], { nullable: true })
    scheduleDescs?: ScheduleDescDto[];

    @Field(() => [TaxDescDto], { nullable: true })
    taxDescs?: TaxDescDto[];

    @Field(() => [TaxSummaryDescDto], { nullable: true })
    taxSummaryDescs?: TaxSummaryDescDto[];

    @Field(() => [ObFeeDescDto], { nullable: true })
    obFeeDescs?: ObFeeDescDto[];

    @Field(() => [FareComponentDescDto], { nullable: true })
    fareComponentDescs?: FareComponentDescDto[];

    @Field(() => [BaggageAllowanceDescDto], { nullable: true })
    baggageAllowanceDescs?: BaggageAllowanceDescDto[];

    @Field(() => [LegDescDto], { nullable: true })
    legDescs?: LegDescDto[];

    @Field(() => [ItineraryGroupDto], { nullable: true })
    itineraryGroups?: ItineraryGroupDto[];
}
