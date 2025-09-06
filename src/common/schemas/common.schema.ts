import { Field, InputType, ObjectType } from '@nestjs/graphql';
import { IsNumber } from 'class-validator';

@ObjectType()
export class CommonResponse {
    @Field(() => Boolean)
    success: boolean;

    @Field(() => String)
    message: string;

    @Field(() => String, { nullable: true })
    errorCode?: string;
}

@InputType()
export class PaginationRequest {
    @Field(() => Number)
    @IsNumber()
    limit: number;

    @Field(() => Number)
    @IsNumber()
    offset: number;
}

@ObjectType()
export class PaginationResponse extends CommonResponse {
    @Field(() => Number)
    total: number;
}
