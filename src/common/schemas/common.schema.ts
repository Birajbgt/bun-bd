import { Field, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class CommonResponse {
    @Field(() => Boolean)
    success: boolean;

    @Field(() => String)
    message: string;

    @Field(() => String, { nullable: false })
    errorCode?: string;
}
