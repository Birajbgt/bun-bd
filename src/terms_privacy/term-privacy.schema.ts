import { Field, InputType, ObjectType } from '@nestjs/graphql';
import { IsNotEmpty, IsString } from 'class-validator';
import { ConditionsEnum } from '@/common/enum/conditions.enum';
import { CommonResponse } from '@/common/schemas/common.schema';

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

@InputType()
export class getTermPrivacyRequest {
    @Field(() => ConditionsEnum)
    @IsNotEmpty()
    assign: ConditionsEnum;
}



@ObjectType()
export class CreateTermAndPrivacyResponse extends CommonResponse {
    @Field(() => String)
    assign: ConditionsEnum;
    @Field(() => String)
    @IsNotEmpty()
    @IsString()
    text: string;
}
