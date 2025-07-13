import { InputType, Field } from '@nestjs/graphql';
import {
    IsString,
    IsOptional,
    IsDateString,
    IsNumber,
    Min,
    Max,
} from 'class-validator';

@InputType()
export class BfmSearchInput {
    @Field()
    @IsString()
    origin: string;

    @Field()
    @IsString()
    destination: string;

    @Field()
    @IsDateString()
    departureDate: string;

    @Field({ nullable: true })
    @IsOptional()
    @IsDateString()
    returnDate?: string;

    @Field()
    @IsNumber()
    @Min(1)
    @Max(9)
    passengers: number;

    @Field()
    @IsString()
    cabin: 'Y' | 'C' | 'F' | 'W'; // Economy, Business, First, Premium
}
