import { Field, InputType, Int, ObjectType } from '@nestjs/graphql';
import { IsArray, IsEmail, IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';
import { CommonResponse } from '@/common/schemas/common.schema';
import { GroupQuery } from '@/group-query/group-query.entity';

@InputType()
export class GroupQueryInput {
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

    @Field(() => Number)
    @IsNotEmpty()
    numberOfPassengers: number;

    @Field(() => String, { nullable: true })
    @IsOptional()
    specialRequest?: string;
}

@ObjectType()
export class TripDestinationOutput {
    @Field(() => String)
    id: string;

    @Field()
    country: string;

    @Field()
    city: string;

    @Field()
    startingDate: number;
    @Field()
    endingDate: number;
}

@ObjectType()
export class GroupQueryOutput extends CommonResponse {
    @Field(() => GroupQuery, { nullable: true })
    data: GroupQuery | null;
}

@ObjectType()
export class GroupQueryListOutput {
    @Field(() => [GroupQuery], { nullable: true })
    items: GroupQuery[] | null;

    @Field(() => Int)
    total: number;
}

@ObjectType()
export class GroupQueryListQueryOutput extends CommonResponse {
    @Field(() => GroupQueryListOutput, { nullable: true })
    items: GroupQueryListOutput | null;
}
