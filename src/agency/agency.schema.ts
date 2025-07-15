import { Field, InputType, ObjectType } from '@nestjs/graphql';
import { IsEmail, IsNotEmpty, IsPhoneNumber, MaxLength, MinLength } from 'class-validator';
import { CommonResponse } from '@/common/schemas/common.schema';

@InputType()
export class CreateAgencyRequest {
    @Field(() => String)
    @IsNotEmpty()
    @IsEmail()
    @MaxLength(255)
    email: string;

    @Field(() => String)
    @IsNotEmpty()
    @MinLength(8)
    @MaxLength(255)
    password: string;

    @Field(() => String)
    @IsNotEmpty()
    @IsPhoneNumber()
    @MinLength(10)
    @MaxLength(15)
    phone: string;

    @Field(() => String)
    @IsNotEmpty()
    @MinLength(2)
    @MaxLength(50)
    contactPersonName: string;

    @Field(() => String)
    @IsNotEmpty()
    @IsPhoneNumber()
    @MinLength(10)
    @MaxLength(50)
    contactPersonNumber: string;

    @Field(() => String)
    @MinLength(2)
    @MaxLength(50)
    licenseNumber: string;
}

@ObjectType()
export class CreateAgencyResponse extends CommonResponse {
    @Field(() => String)
    id: string;
}
