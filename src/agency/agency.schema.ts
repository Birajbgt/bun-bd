import { Field, Float, ID, InputType, ObjectType } from '@nestjs/graphql';
import {
    IsEmail,
    IsEnum,
    IsMobilePhone,
    IsNotEmpty,
    IsNumber,
    IsOptional,
    IsPhoneNumber,
    IsPositive,
    IsString,
    MaxLength,
    MinLength,
} from 'class-validator';
import { CommonResponse, PaginationResponse } from '@/common/schemas/common.schema';
import { AgencyEntity } from '@/agency/agency.entity';
import { AgentEntity } from '@/agent/agent.entity';
import { UserGender } from '@/common/enum/user.enum';

@InputType()
export class CreateAgencyRequest {
    @Field(() => String)
    @IsNotEmpty()
    @MinLength(2)
    @MaxLength(50)
    name: string;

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
    @MinLength(2)
    @MaxLength(50)
    contactPersonName: string;

    @Field(() => String)
    @IsNotEmpty()
    @IsMobilePhone()
    @MinLength(10)
    @MaxLength(50)
    contactPersonNumber: string;

    @Field(() => String)
    @MinLength(2)
    @MaxLength(50)
    licenseNumber: string;

    @Field(() => String)
    @IsNotEmpty()
    logoUrl: string;
}

@ObjectType()
export class CreateAgencyResponse extends CommonResponse {
    @Field(() => String)
    id: string;
}

@ObjectType()
export class GetAllAgenciesResponse extends PaginationResponse {
    @Field(() => [AgencyWithAgentCount])
    agencies: AgencyWithAgentCount[];
}

@ObjectType()
export class AgencyWithAgentCount extends AgencyEntity {
    @Field(() => Number)
    agentCount: number;
    @Field(() => Number, { nullable: true })
    ttlTime: number;
}

@ObjectType()
export class AgencyWithAgent extends AgencyEntity {
    @Field(() => Number)
    agentCount: number;

    @Field(() => [AgentEntity])
    agents?: AgentEntity[];

    @Field(() => Number, { nullable: true })
    ttlTime?: number | null;
}

@ObjectType()
export class GetAgencyByIdResponse extends CommonResponse {
    @Field(() => AgencyWithAgent)
    agency: AgencyWithAgent;
}

@ObjectType()
export class GetAgencyResponse extends CommonResponse {
    @Field(() => AgencyEntity, { nullable: true })
    agency?: AgencyEntity | null;
}

@InputType()
export class UpdateAgencyMarkupInput {
    @Field(() => Float, { nullable: true })
    @IsOptional()
    @IsNumber()
    MarkupValue: number;
}

@InputType()
export class UpdateAgencyMarkupLimitInput {
    @Field(() => Number)
    @IsPositive()
    @IsNumber()
    MarkupValue: number;
    @Field(() => ID)
    @IsNotEmpty()
    agencyId: string;
}

@InputType()
export class BlockAgencyInput {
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
export class UnblockAgencyInput {
    @Field(() => String)
    @IsNotEmpty()
    @IsString()
    id: string;
}

@ObjectType()
export class BlockAgencyResponse extends CommonResponse {}

@ObjectType()
export class UnblockAgencyResponse extends CommonResponse {}

@InputType()
export class UpdateAgencyProfileInput {
    @Field(() => String, { nullable: true })
    @IsOptional()
    @MinLength(2)
    @MaxLength(50)
    name?: string;

    @Field(() => String, { nullable: true })
    @IsOptional()
    @MinLength(2)
    @MaxLength(50)
    licenseNumber?: string;

    @Field(() => String, { nullable: true })
    @IsOptional()
    @MinLength(2)
    @MaxLength(50)
    contactPersonName?: string;

    @Field(() => String, { nullable: true })
    @IsOptional()
    @MinLength(10)
    @MaxLength(50)
    contactPersonNumber?: string;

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
    @IsString()
    logo?: string;
}
