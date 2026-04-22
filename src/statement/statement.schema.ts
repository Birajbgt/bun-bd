import { ObjectType, Field } from '@nestjs/graphql';

@ObjectType()
export class StatementResponse {
    @Field()
    message: string;
}
