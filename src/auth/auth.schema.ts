import { Field, InputType, ObjectType } from '@nestjs/graphql';
import { IsEmail, IsEnum, IsNotEmpty, MaxLength, MinLength, IsString } from 'class-validator';
import { UserRole } from '@/common/enum/user.enum';
import { CommonResponse } from '@/common/schemas/common.schema';
import { UserTokenPayload } from '@/common/utils/token.util';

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
@ObjectType()
export class UserTokenPayLoad {
    @Field(() => String)
    id: string;
    @Field(() => String)
    email: string;
    @Field(() => UserRole)
    role: UserRole;
}

@ObjectType()
export class GoogleLoginResponse extends CommonResponse {
    @Field(() => String)
    accessToken: string;

    @Field(() => String)
    refreshToken: string;

    @Field(() => UserTokenPayLoad)
    user: UserTokenPayload;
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
export class ChangePasswordRequest {
    @Field(() => String)
    @IsNotEmpty()
    oldPassword: string;

    @Field(() => String)
    @IsNotEmpty()
    @MinLength(8)
    @MaxLength(255)
    newPassword: string;
}

@ObjectType()
export class ChangePasswordResponse {
    @Field()
    success: boolean;

    @Field()
    message: string;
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
