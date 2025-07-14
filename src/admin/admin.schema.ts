import { Field, InputType } from '@nestjs/graphql';
import { IsEmail, IsEnum, IsNotEmpty, IsNumber, IsPhoneNumber, IsString, MaxLength, MinLength } from 'class-validator';
import { UserGender } from '@/common/enum/user.enum';

@InputType('CreateSubAdminInput')
export class CreateSubAdminInput {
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

    @Field(() => UserGender)
    @IsNotEmpty()
    @IsEnum(UserGender)
    gender: UserGender;

    @Field(() => Number)
    @IsNumber({ allowInfinity: false, allowNaN: false, maxDecimalPlaces: 0 })
    dateOfBirth: number;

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
}
