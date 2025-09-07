import { Field, InputType, ObjectType } from '@nestjs/graphql';
import { IsEmail, IsNotEmpty, IsNumber, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { CommonResponse, PaginationResponse } from '@/common/schemas/common.schema';
import { UserEntity } from '@/user/user.entity';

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
