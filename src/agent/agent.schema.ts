import { Field, InputType, ObjectType } from '@nestjs/graphql';
import { IsEmail, IsNotEmpty, IsNumber, IsPhoneNumber, IsString, MaxLength, MinLength } from 'class-validator';
import { CommonResponse } from '@/common/schemas/common.schema';

@InputType()
export class CreateAgentRequest {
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
    @IsNumber()
    dateOfBirth: number;

    @Field(() => String)
    @IsNotEmpty()
    @IsString()
    @MinLength(2)
    @MaxLength(100)
    nationality: string;

    @Field(() => String)
    @IsNotEmpty()
    @IsString()
    @MinLength(2)
    @MaxLength(255)
    address: string;
}

@ObjectType()
export class CreateAgentResponse extends CommonResponse {
    @Field(() => String)
    id: string;
}
