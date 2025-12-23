import { Field, InputType, ObjectType } from '@nestjs/graphql';
import { CommonResponse } from '@/common/schemas/common.schema';
import {
    IsEmail,
    IsMobilePhone,
    IsNotEmpty,
    IsOptional,
    IsPhoneNumber,
    IsString,
    MaxLength,
    MinLength,
} from 'class-validator';
import { Contact } from '@/contact/contact.entity';

@InputType()
export class CreateContactRequest {
    @Field(() => String)
    @IsNotEmpty()
    @IsString()
    name: string;

    @Field(() => String)
    @IsNotEmpty()
    @IsEmail()
    @MaxLength(255)
    email: string;

    @Field(() => String)
    @IsOptional()
    @IsMobilePhone()
    @MinLength(10)
    @MaxLength(50)
    phone: string;

    @Field(() => String)
    @IsString()
    message?: string;
}

@ObjectType()
export class CreateContactResponse extends CommonResponse {
    @Field(() => String)
    id: string;
}
@ObjectType()
export class GetContactByIdResponse extends CommonResponse {
    @Field(() => Contact, { nullable: true })
    contact?: Contact;
}

@ObjectType()
export class GetAllContactResponse extends CommonResponse {
    @Field(() => [Contact])
    contact: Contact[];
    @Field(() => Number)
    total: number;
}
