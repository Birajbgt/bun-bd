import { Field, InputType } from '@nestjs/graphql';
import { IsNotEmpty, IsString, IsNumber, IsArray, IsDateString, IsOptional } from 'class-validator';

@InputType()
export class CreateHeliPackageRequest {
    @Field(() => String)
    @IsNotEmpty()
    @IsString()
    title: string;

    @Field(() => String)
    @IsNotEmpty()
    @IsString()
    description: string;

    @Field(() => String, { nullable: true })
    @IsOptional()
    @IsString()
    packageType?: string;

    @Field(() => [String])
    @IsArray()
    @IsDateString({}, { each: true })
    dates: string[];

    @Field()
    @IsString()
    currency: string;

    @Field(() => Number)
    @IsNumber()
    price: number;

    @Field(() => Number)
    @IsNumber()
    numberOfPerson: number;
}
