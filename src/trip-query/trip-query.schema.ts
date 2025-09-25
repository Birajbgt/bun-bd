import { Field, InputType, Int, ObjectType } from '@nestjs/graphql';
import { IsArray, IsEmail, IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, Max, Min } from 'class-validator';
import { TravelClass } from '@/common/enum/sabre.enum';
import { TripQueryEntity } from '@/trip-query/trip-query.entity';
import { CommonResponse } from '@/common/schemas/common.schema';

@InputType()
export class TripQueryInput {
    @Field(() => String)
    @IsNotEmpty()
    @IsString()
    name: string;

    @Field(() => String)
    @IsNotEmpty()
    @IsEmail()
    email: string;

    @Field(() => String)
    @IsNotEmpty()
    contactNumber: string;

    @Field(() => Number)
    @IsNotEmpty()
    @IsNumber({ allowInfinity: false, allowNaN: false, maxDecimalPlaces: 0 })
    startingDate: number;
    @Field(() => Number)
    @IsNumber({ allowInfinity: false, allowNaN: false, maxDecimalPlaces: 0 })
    @IsNotEmpty()
    endingDate: number;

    @Field(() => [String])
    @IsArray()
    @IsString({ each: true })
    @IsNotEmpty({ each: true })
    airline: string[];

    @Field(() => String)
    @IsNotEmpty()
    @IsString()
    country: string;

    @Field(() => [String])
    @IsArray()
    @IsString({ each: true })
    @IsNotEmpty({ each: true })
    city: string[];

    @Field(() => TravelClass)
    @IsEnum(TravelClass)
    ticketCategory: TravelClass;

    @Field(() => Number)
    @IsNotEmpty()
    adultMale: number;

    @Field(() => Number)
    @IsNotEmpty()
    adultFemale: number;

    @Field(() => Number)
    @IsNotEmpty()
    child: number;

    @Field(() => Number)
    @IsNotEmpty()
    numberOfRooms: number;

    @Field(() => Boolean)
    @IsNotEmpty()
    food: boolean;

    @Field(() => Boolean)
    @IsNotEmpty()
    guide: boolean;

    @Field(() => Boolean)
    @IsNotEmpty()
    privateTransport: boolean;

    @Field(() => Number)
    @Min(0)
    @Max(5)
    @IsNotEmpty()
    accommodations: number;

    @Field(() => String, { nullable: true })
    @IsOptional()
    specialRequest?: string;
}

@InputType()
export class UpdateTripQueryInput {
    @Field(() => String)
    @IsNotEmpty()
    @IsString()
    id: string;

    @Field(() => Boolean)
    @IsNotEmpty()
    active: boolean;
}

@ObjectType()
export class TripQueryListOutput {
    @Field(() => [TripQueryEntity])
    data: TripQueryEntity[];

    @Field(() => Int)
    total: number;
}

@ObjectType()
export class TripQueryListQueryOutput extends CommonResponse {
    @Field(() => [TripQueryEntity], { nullable: true })
    items: TripQueryEntity[] | null;

    @Field(() => Int)
    total: number;
}
@ObjectType()
export class TripQueryOutput extends CommonResponse {
    @Field(() => TripQueryEntity, { nullable: true })
    tripQuery?: TripQueryEntity | null;
}
