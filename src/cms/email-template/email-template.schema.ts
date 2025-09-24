import { Field, InputType, ObjectType } from '@nestjs/graphql';
import { IsNotEmpty } from 'class-validator';
import { CommonResponse } from '@/common/schemas/common.schema';
import { EmailTemplateEntity } from '@/cms/email-template/email-template.entity';

@InputType()
export class CreateEmailTemplateRequest {
    @Field(() => String)
    @IsNotEmpty()
    categoryId: string;
    @Field(() => String)
    @IsNotEmpty()
    subject: string;
    @Field(() => String)
    @IsNotEmpty()
    body: string;
}

@ObjectType()
export class EmailTemplateResponse extends CommonResponse {
    @Field(() => EmailTemplateEntity, { nullable: true })
    template: EmailTemplateEntity;
}

@ObjectType()
export class EmailTemplatesResponse extends CommonResponse {
    @Field(() => [EmailTemplateEntity], { nullable: true })
    templates?: EmailTemplateEntity[];
}
