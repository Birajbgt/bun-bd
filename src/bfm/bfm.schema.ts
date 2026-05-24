import { InputType, Field, Float } from '@nestjs/graphql';
import {
    IsString,
    IsNumber,
    Min,
    Max,
    IsEnum,
    IsArray,
    ValidateNested,
    ArrayMinSize,
    MinLength,
    MaxLength,
    IsDateString,
    Validate,
    IsOptional,
} from 'class-validator';
import { TimeSlot, TransitType, TravelClass } from '@/common/enum/sabre.enum';
import { Transform, Type } from 'class-transformer';
import { PassengerCountValidator } from '@/common/validator/custom.validator';

@InputType()
export class BfmFilterInput {
    @Field(() => Float, { nullable: true })
    @IsOptional()
    @IsNumber()
    @Min(0)
    minPrice?: number | null;

    @Field(() => Float, { nullable: true })
    @IsOptional()
    @IsNumber()
    @Min(0)
    maxPrice?: number | null;

    @Field(() => [String], { nullable: true })
    @IsOptional()
    @IsArray()
    airlines: string[] | null;

    @Field(() => TravelClass, { nullable: true })
    @IsEnum(TravelClass)
    classes: TravelClass;

    @Field(() => [TimeSlot], { nullable: true })
    @IsOptional()
    @IsEnum(TimeSlot, { each: true })
    timeSlots?: TimeSlot[];

    @Field(() => [TransitType], { nullable: true })
    @IsOptional()
    @IsEnum(TransitType, { each: true })
    transit?: TransitType[];
}

@InputType()
export class BfmRequestInput {
    @Field(() => [SegmentInput])
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => SegmentInput)
    @ArrayMinSize(1)
    segments: SegmentInput[];
    @Field({ nullable: true, defaultValue: 0 })
    @IsNumber()
    @Min(0)
    @Max(9)
    adult: number;

    @Field({ nullable: true, defaultValue: 0 })
    @IsNumber()
    @Min(0)
    @Max(9)
    children: number;

    @Field({ nullable: true, defaultValue: 0 })
    @IsNumber()
    @Min(0)
    @Max(9)
    infant: number;

    @Field({ nullable: true, defaultValue: 0 })
    @IsNumber()
    @Min(0)
    @Max(9)
    student: number;

    @Field({ nullable: true, defaultValue: 0 })
    @IsNumber()
    @Min(0)
    @Max(9)
    labour: number;

    @Field(() => TravelClass)
    @IsEnum(TravelClass)
    cabin: TravelClass;

    @Field()
    @IsString()
    @Transform(({ value }: { value: string }) => value?.toUpperCase())
    countryCode: string;
    @Validate(PassengerCountValidator)
    @IsOptional()
    _validatePassengerCount?: any;

    @Field(() => BfmFilterInput, { nullable: true })
    @IsOptional()
    filter?: BfmFilterInput | null;
}

@InputType()
export class SegmentInput {
    @Field()
    @IsString()
    @Type(() => String)
    @Transform(({ value }: { value: string }) => value?.toUpperCase())
    @MinLength(3)
    @MaxLength(3)
    origin: string;

    @Field()
    @IsString()
    @Type(() => String)
    @Transform(({ value }: { value: string }) => value?.toUpperCase())
    @MinLength(3)
    @MaxLength(3)
    destination: string;

    @Field()
    @IsDateString()
    departureDate: string;
}
