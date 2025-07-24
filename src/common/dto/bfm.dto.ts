import { Field, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class MessageDto {
    @Field()
    severity: string;
    @Field()
    code: string;
    @Field()
    text: string;
    @Field()
    type: string;
}

@ObjectType()
export class PassengerTypeQuantity {
    @Field()
    Code: string;
    @Field()
    Quantity: number;
}
