import { InputType, Field } from '@nestjs/graphql';
import {
    IsString,
    IsNumber,
    Min,
    Max,
    IsEnum,
    IsArray,
    ValidateNested,
    ArrayMinSize,
} from 'class-validator';
import { TravelClass } from '@/common/enum/sabre.enum';
import { Type } from 'class-transformer';
import { SegmentInput } from '@/bargainFinderMax/input/segment.input';

@InputType()
export class BfmSearchInput {
    @Field(() => [SegmentInput])
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => SegmentInput)
    @ArrayMinSize(1)
    segments: SegmentInput[];

    @Field()
    @IsNumber()
    @Min(1)
    @Max(9)
    adult: number;

    @Field()
    @IsNumber()
    @Min(1)
    @Max(9)
    children: number;

    @Field()
    @IsNumber()
    @Min(1)
    @Max(9)
    infant: number;

    @Field(() => TravelClass)
    @IsEnum(TravelClass)
    cabin: TravelClass;

    @Field()
    @IsString()
    countryCode: string;
}
