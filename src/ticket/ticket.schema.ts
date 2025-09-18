import { InputType, Field, ObjectType } from '@nestjs/graphql';
import { IsString } from 'class-validator';

@InputType()
export class Ticket {
    @Field()
    @IsString()
    PNR_Id: string;
}
@ObjectType()
export class TicketResponse {
    @Field()
    ticketNumber: string;
    @Field()
    firstName: string;
    @Field()
    lastName: string;
    @Field({ nullable: true })
    middleName: string;
}
