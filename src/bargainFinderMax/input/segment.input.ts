import { IsString, IsDateString, MinLength, MaxLength } from 'class-validator';
import { Field, InputType } from '@nestjs/graphql';
import { Transform, Type } from 'class-transformer';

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
