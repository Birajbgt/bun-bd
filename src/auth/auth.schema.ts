import { Field, InputType, ObjectType } from '@nestjs/graphql';
import { IsEmail, IsEnum, IsNotEmpty, MaxLength, MinLength, IsString } from 'class-validator';
import { UserRole } from '@/common/enum/user.enum';
import { CommonResponse } from '@/common/schemas/common.schema';

@InputType()
export class LoginInput {
    @Field(() => String)
    @IsNotEmpty()
    @IsEmail()
    email: string;

    @Field(() => String)
    @IsNotEmpty()
    @MinLength(8)
    @MaxLength(255)
    password: string;

    @Field(() => UserRole)
    @IsNotEmpty()
    @IsEnum(UserRole, { message: 'Invalid User Role' })
    role: UserRole;
}

@InputType()
export class RefreshTokenInput {
    @Field(() => String)
    @IsNotEmpty()
    refreshToken: string;
}

@InputType()
export class TwoFactorAuthInput {
    @Field(() => String)
    @IsNotEmpty()
    @IsEmail()
    email: string;

    @Field(() => UserRole)
    @IsNotEmpty()
    @IsEnum(UserRole, { message: 'Invalid User Role' })
    role: UserRole;

    @Field(() => Boolean)
    @IsNotEmpty()
    enable: boolean;
}

@InputType()
export class VerifyTwoFactorAuthInput {
    @Field(() => String)
    @IsNotEmpty()
    @IsEmail()
    email: string;

    @Field(() => UserRole)
    @IsNotEmpty()
    @IsEnum(UserRole, { message: 'Invalid User Role' })
    role: UserRole;

    @Field(() => String)
    @IsNotEmpty()
    @IsString()
    code: string;
}

@ObjectType()
export class LoginResponse extends CommonResponse {
    @Field(() => String)
    accessToken: string;

    @Field(() => String)
    refreshToken: string;
}

@InputType()
export class ValidateForgotPasswordRequest {
    @Field(() => String)
    @IsNotEmpty()
    token: string;

    @Field(() => String)
    @IsNotEmpty()
    @MinLength(8)
    @MaxLength(255)
    password: string;
}

@InputType()
export class InitiateForgotPasswordRequest {
    @Field(() => String)
    @IsNotEmpty()
    @IsEmail()
    email: string;

    @Field(() => UserRole)
    @IsNotEmpty()
    @IsEnum(UserRole, { message: 'Invalid User Role' })
    role: UserRole;
}
