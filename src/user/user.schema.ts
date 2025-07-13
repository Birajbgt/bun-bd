import { Field, InputType, Int } from '@nestjs/graphql';
import { IsEmail, MaxLength, MinLength, IsOptional, IsString, IsPhoneNumber, IsEnum, IsNumber } from 'class-validator';
import { UserAccountType, UserGender, UserRole } from '@/common/enum/user.enum';

@InputType('UserInput')
export class UserInput {
    @Field(() => String)
    @IsEmail()
    email: string;

    @Field(() => String)
    @MinLength(2)
    @MaxLength(50)
    firstName: string;

    @Field(() => String, { nullable: true })
    @IsOptional()
    @MinLength(2)
    @MaxLength(50)
    middleName?: string;

    @Field(() => String)
    @MinLength(2)
    @MaxLength(50)
    lastName: string;

    @Field(() => String)
    @IsString()
    hashedPassword: string;

    @Field(() => UserRole, { defaultValue: UserRole.USER })
    @IsEnum(UserRole)
    role: UserRole;

    @Field(() => UserGender)
    @IsEnum(UserGender)
    gender: UserGender;

    @Field(() => Int)
    @IsNumber()
    dateOfBirth: number;

    @Field(() => String)
    @IsPhoneNumber()
    phone: string;

    @Field(() => String)
    @IsEmail()
    secondaryEmail: string;

    @Field(() => String)
    @IsPhoneNumber()
    secondaryPhone: string;

    @Field(() => String)
    @IsString()
    nationality: string;

    @Field(() => String)
    @IsString()
    address: string;

    @Field(() => UserAccountType, { defaultValue: UserAccountType.WEB })
    @IsEnum(UserAccountType)
    accountType: UserAccountType;

    @Field(() => Boolean, { defaultValue: false })
    isEmailVerified: boolean;

    @Field(() => Boolean, { defaultValue: false })
    isPhoneVerified: boolean;
}
