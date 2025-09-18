import { CommonResponse } from '@/common/schemas/common.schema';
import { Field, InputType, ObjectType } from '@nestjs/graphql';
import { IsNotEmpty, IsString } from 'class-validator';

@InputType()
export class CreateFaqRequest {
    @Field(() => String)
    @IsNotEmpty()
    @IsString()
    question: string;

    @Field(() => String)
    @IsNotEmpty()
    @IsString()
    answer: string;
}

@ObjectType()
export class CreateFaqResponse extends CommonResponse {}

@ObjectType()
export class Faq {
    @Field(() => String, { nullable: false })
    id: string;

    @Field(() => String, { nullable: false })
    question: string;
    @Field(() => String, { nullable: false })
    answer: string;
}

@ObjectType()
export class GetFaqsResponse extends CommonResponse {
    @Field(() => [Faq], { nullable: false })
    faqs: Faq[];
}

@ObjectType()
export class DeleteFaqResponse extends CommonResponse {}
