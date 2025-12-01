import { Field, Float, InputType, ObjectType } from '@nestjs/graphql';
import {
    IsArray,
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
import { UserGender } from '@/common/enum/user.enum';
import { CommonResponse, PaginationResponse } from '@/common/schemas/common.schema';
import { AdminEntity } from '@/admin/admin.entity';

@InputType()
export class CreateSubAdminRequest {
    @Field(() => String)
    @IsNotEmpty()
    @IsString()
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
    @MaxLength(50)
    phone: string;

    @Field(() => String)
    @IsString()
    @MinLength(2)
    @MaxLength(100)
    nationality: string;

    @Field(() => String)
    @IsString()
    @MinLength(2)
    @MaxLength(255)
    address?: string;

    @Field(() => [String])
    @IsArray()
    @IsOptional()
    permission?: string[];
}

@ObjectType()
export class CreateSubAdminResponse extends CommonResponse {
    @Field(() => String)
    id: string;
}

@ObjectType()
export class GetAllSubAdminsResponse extends PaginationResponse {
    @Field(() => [AdminEntity])
    admins: AdminEntity[];
}

@ObjectType()
export class GetSubAdminByIdResponse extends CommonResponse {
    @Field(() => AdminEntity)
    admin: AdminEntity;
}
@InputType()
export class UpdateAdminMarkupInput {
    @Field(() => Float, { nullable: true })
    @IsOptional()
    @IsNumber()
    userMarkupValue?: number;

    @Field(() => Float, { nullable: true })
    @IsOptional()
    @IsNumber()
    agencyMarkupValue?: number;
}
@InputType()
export class UpdateAdminPermissionsInput {
    @Field(() => String)
    @IsNotEmpty()
    @IsString()
    id: string;

    @Field(() => [String])
    @IsArray()
    permission?: string[];
}

@ObjectType()
export class AdminMarkupResponse extends CommonResponse {
    @Field(() => AdminMarkup, { nullable: true })
    admin?: AdminMarkup | null;
}
@ObjectType()
export class AdminMarkup {
    @Field(() => Number, { nullable: true })
    userMarkupValue?: number;

    @Field(() => Number, { nullable: true })
    agencyMarkupValue?: number;
}

@InputType()
export class UpdateAdminProfileInput {
    @Field(() => String, { nullable: true })
    @IsOptional()
    @IsString()
    @MinLength(2)
    @MaxLength(50)
    name?: string;

    @Field(() => String, { nullable: true })
    @IsOptional()
    @IsMobilePhone()
    @MinLength(10)
    @MaxLength(50)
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
}

@InputType()
export class BlockAdminInput {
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
export class UnblockAdminInput {
    @Field(() => String)
    @IsNotEmpty()
    @IsString()
    id: string;
}

@ObjectType()
export class BlockAdminResponse extends CommonResponse {}

@ObjectType()
export class UnblockAdminResponse extends CommonResponse {}
