import { Field, InputType, ObjectType } from '@nestjs/graphql';
import { IsEmail, IsEnum, IsNotEmpty, MaxLength, MinLength } from 'class-validator';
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

@ObjectType()
export class LoginResponse extends CommonResponse {
    @Field(() => String)
    accessToken: string;

    @Field(() => String)
    refreshToken: string;
}
