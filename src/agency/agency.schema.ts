import { Field, Float, ID, InputType, ObjectType } from '@nestjs/graphql';
import {
    IsEmail,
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

@ObjectType()
export class GetAllAgenciesResponse extends PaginationResponse {
    @Field(() => [AgencyWithAgentCount])
    agencies: AgencyWithAgentCount[];
}

@ObjectType()
export class AgencyWithAgentCount extends AgencyEntity {
    @Field(() => Number)
    agentCount: number;
}

@ObjectType()
export class AgencyWithAgent extends AgencyEntity {
    @Field(() => Number)
    agentCount: number;

    @Field(() => [AgentEntity])
    agents?: AgentEntity[];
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
