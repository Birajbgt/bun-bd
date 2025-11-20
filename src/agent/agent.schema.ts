import { Field, InputType, ObjectType } from '@nestjs/graphql';
import {
    IsDateString,
    IsEmail,
    IsEnum,
    IsMobilePhone,
    IsNotEmpty,
    IsNumber,
    IsOptional,
    IsPhoneNumber,
    IsString,
    MaxLength,
    MinLength,
} from 'class-validator';
import { CommonResponse, PaginationResponse } from '@/common/schemas/common.schema';
import { AgentEntity } from '@/agent/agent.entity';
import { UserGender } from '@/common/enum/user.enum';
import { Column } from 'typeorm';

@InputType()
export class CreateAgentRequest {
    @Field(() => String)
    @IsNotEmpty()
    @MinLength(2)
    @MaxLength(50)
    firstName: string;

    @Field(() => String, { nullable: true })
    @IsOptional()
    @MaxLength(50)
    middleName?: string;

    @Field(() => String)
    @IsNotEmpty()
    @MinLength(2)
    @MaxLength(50)
    lastName: string;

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
    @IsMobilePhone()
    @MinLength(10)
    @MaxLength(15)
    phone: string;

    @Field(() => String)
    @IsNotEmpty()
    @IsDateString()
    dateOfBirth: string;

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

    @Field(() => UserGender)
    @IsOptional()
    @IsEnum(UserGender)
    gender?: UserGender;

    @Field(() => String, { nullable: true })
    @IsOptional()
    DocumentNumber: string;

    @Field(() => Number, { nullable: true })
    @IsOptional()
    @IsNumber()
    DocumentDate?: number;
}

@ObjectType()
export class CreateAgentResponse extends CommonResponse {
    @Field(() => String)
    id: string;
}

@ObjectType()
export class GetAllAgentsResponse extends PaginationResponse {
    @Field(() => [AgentEntity])
    agents: AgentEntity[];
}

@ObjectType()
export class GetAgentByIdResponse extends CommonResponse {
    @Field(() => AgentEntity)
    agent: AgentEntity;
}

@InputType()
export class BlockAgentInput {
    @Field(() => String)
    @IsNotEmpty()
    @IsString()
    id: string;

    @Field(() => Number)
    @IsNotEmpty()
    @IsNumber()
    blockExpireTimestamp: number;
}

@InputType()
export class UnblockAgentInput {
    @Field(() => String)
    @IsNotEmpty()
    @IsString()
    id: string;
}

@ObjectType()
export class BlockAgentResponse extends CommonResponse {}

@ObjectType()
export class UnblockAgentResponse extends CommonResponse {}

@InputType()
export class UpdateAgentProfileInput {
    @Field(() => String, { nullable: true })
    @IsOptional()
    @MinLength(2)
    @MaxLength(50)
    firstName?: string;

    @Field(() => String, { nullable: true })
    @IsOptional()
    @MaxLength(50)
    middleName?: string;

    @Field(() => String, { nullable: true })
    @IsOptional()
    @MinLength(2)
    @MaxLength(50)
    lastName?: string;

    @Field(() => String, { nullable: true })
    @IsOptional()
    @IsMobilePhone()
    @MinLength(10)
    @MaxLength(15)
    phone?: string;

    @Field(() => UserGender, { nullable: true })
    @IsOptional()
    @IsEnum(UserGender)
    gender?: UserGender;

    @Field(() => Number, { nullable: true })
    @IsOptional()
    @IsNumber({ allowInfinity: false, allowNaN: false, maxDecimalPlaces: 0 })
    dateOfBirth?: number;

    @Field(() => String, { nullable: true })
    @IsOptional()
    @IsString()
    @MinLength(2)
    @MaxLength(100)
    nationality?: string;

    @Field(() => String, { nullable: true })
    @IsOptional()
    @IsString()
    @MinLength(2)
    @MaxLength(255)
    address?: string;

    @Field(() => String, { nullable: true })
    @IsOptional()
    @IsMobilePhone()
    @MinLength(10)
    @MaxLength(50)
    secondaryPhone?: string;

    @Field(() => String, { nullable: true })
    @IsOptional()
    @IsEmail()
    secondaryEmail?: string;

    @Field(() => String, { nullable: true })
    @IsOptional()
    DocumentNumber: string;

    @Field(() => Number, { nullable: true })
    @IsOptional()
    @IsNumber()
    DocumentDate?: number;
}
