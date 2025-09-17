import { Field, InputType } from '@nestjs/graphql';
import { IsNotEmpty, IsString } from 'class-validator';
import { ConditionsEnum } from '@/common/enum/conditions.enum';

@InputType()
export class CreateTermAndPrivacyRequest {
    @Field(() => String)
    @IsNotEmpty()
    @IsString()
    text: string;

    @Field(() => ConditionsEnum)
    @IsNotEmpty()
    assign: ConditionsEnum;
}
