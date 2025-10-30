import { Field, InputType, ObjectType } from '@nestjs/graphql';
import { IsNotEmpty, IsString, IsNumber, IsArray, IsDateString, IsOptional } from 'class-validator';
import { CommonResponse } from '@/common/schemas/common.schema';
import { Contact } from '@/contact/contact.entity';
import { HeliPackage } from '@/heli/heli.entity';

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

@ObjectType()
export class GetHeliPackageByIdResponse extends CommonResponse {
    @Field(() => HeliPackage, { nullable: true })
    package?: HeliPackage;
}

@ObjectType()
export class GetAllHeliPackageResponse extends CommonResponse {
    @Field(() => [HeliPackage])
    packages: HeliPackage[];
    @Field(() => Number)
    total: number;
}
