import { Field, InputType, ObjectType } from '@nestjs/graphql';
import { IsNotEmpty } from 'class-validator';
import { CommonResponse } from '@/common/schemas/common.schema';
import { EmailCategoryEntity } from '@/cms/email-category/email-category.entity';

@InputType()
export class EmailCategoryRequest {
    @Field(() => String)
    @IsNotEmpty()
    name: string;

    @Field(() => String)
    @IsNotEmpty()
    description: string;
}

@ObjectType()
export class EmailCategoryResponse extends CommonResponse{
    @Field(() => EmailCategoryEntity)
    category: EmailCategoryEntity;
}
