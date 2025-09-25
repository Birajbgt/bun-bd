import { Field, InputType, Int, ObjectType } from '@nestjs/graphql';
import { IsNotEmpty } from 'class-validator';
import { CommonResponse } from '@/common/schemas/common.schema';
import { EmailCategoryEntity } from '@/cms/email-category/email-category.entity';
import { EmailTemplateEntity } from '@/cms/email-template/email-template.entity';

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

@ObjectType()
export class EmailCategoryWithTemplatesResponse extends EmailCategoryEntity {
    @Field(() => [EmailTemplateEntity], { nullable: true })
    templates?: EmailTemplateEntity[];

    @Field(() => Int, { nullable: true })
    templatesCount?: number;
}
@ObjectType()
export class EmailCategoriesResponse extends CommonResponse {
    @Field(() => [EmailCategoryWithTemplatesResponse], { nullable: true })
    categories?: EmailCategoryWithTemplatesResponse[];
}

@ObjectType()
export class EmailCategoryResponseById extends CommonResponse {
    @Field(() => EmailCategoryWithTemplatesResponse, { nullable: true })
    category?: EmailCategoryWithTemplatesResponse;
}
