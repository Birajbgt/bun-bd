import { Field, InputType } from '@nestjs/graphql';
import { IsEmail, IsNotEmpty, MaxLength, MinLength } from 'class-validator';

@InputType('UserInput')
export class UserInput {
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
}
