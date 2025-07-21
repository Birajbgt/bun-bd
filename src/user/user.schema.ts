import { Field, InputType, ObjectType } from '@nestjs/graphql';
import { IsEmail, IsNotEmpty, MaxLength, MinLength } from 'class-validator';
import { CommonResponse, PaginationResponse } from '@/common/schemas/common.schema';
import { UserEntity } from '@/user/user.entity';

@InputType()
export class CreateUserInput {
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
