import { Field, InputType, ObjectType } from '@nestjs/graphql';
import { IsEmail, IsNotEmpty } from 'class-validator';
import { EmailTemplate } from '@/cms/email-template/email-template.schema';
import { CommonResponse } from '@/common/schemas/common.schema';
import { BulkEmailEntity } from '@/cms/bulk-email/bulk-email.entity';
import { UserRole } from '@/common/enum/user.enum';

@InputType()
export class BulkEmailInput extends EmailTemplate {
    @Field(() => [String])
    @IsNotEmpty()
    @IsEmail({}, { each: true })
    receiverEmails: string[];
}

@InputType()
export class BulkEmailByRoleInput extends EmailTemplate {
    @Field(() => [UserRole])
    @IsNotEmpty()
    receiverRole: UserRole[];
}

@ObjectType()
export class BulkEmailResponse extends CommonResponse {
    @Field(() => BulkEmailEntity)
    @IsNotEmpty()
    mail: BulkEmailEntity;
}
