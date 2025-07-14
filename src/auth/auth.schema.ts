import { Field, InputType, ObjectType } from '@nestjs/graphql';
import { IsEmail, IsEnum, IsNotEmpty, MinLength } from 'class-validator';
import { UserRole } from '@/common/enum/user.enum';

@InputType()
export class LoginInput {
    @IsNotEmpty()
    @Field(() => String)
    @IsEmail()
    email: string;

    @IsNotEmpty()
    @Field(() => String)
    @MinLength(8)
    password: string;

    @IsNotEmpty()
    @Field(() => UserRole)
    @IsEnum(UserRole, { message: 'Invalid User Role' })
    role: UserRole;
}

@ObjectType()
export class LoginResponse {
    @Field(() => String)
    accessToken: string;

    @Field(() => String)
    refreshToken: string;
}
