import { Field, InputType, ObjectType } from '@nestjs/graphql';
import {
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
import { UserEntity } from '@/user/user.entity';
import { UserGender } from '@/common/enum/user.enum';

@InputType()
export class CreateUserInput {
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

    @Field(() => String, { nullable: true })
    @IsOptional()
    @IsMobilePhone()
    phone: string;
}

@ObjectType()
export class CreateUserResponse extends CommonResponse {
    @Field(() => String)
    id: string;
}

@ObjectType()
export class GetAllUsersResponse extends PaginationResponse {
    @Field(() => [UserEntity])
    users: UserEntity[];
}

@ObjectType()
export class GetUserByIdResponse extends CommonResponse {
    @Field(() => UserEntity)
    user: UserEntity;
}

@InputType()
export class UpdateUserProfileInput {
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

    @Field(() => String, { nullable: true })
    @IsOptional()
    @IsString()
    @MaxLength(255)
    travelDocument?: string;

    @Field(() => Number, { nullable: true })
    @IsOptional()
    @IsNumber()
    travelDocumentExpireTimestamp: number;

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
}

@InputType()
export class BlockUserInput {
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
export class UnblockUserInput {
    @Field(() => String)
    @IsNotEmpty()
    @IsString()
    id: string;
}

@ObjectType()
export class BlockUserResponse extends CommonResponse {}

@ObjectType()
export class UnblockUserResponse extends CommonResponse {}
