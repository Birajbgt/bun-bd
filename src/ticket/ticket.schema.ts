import { InputType, Field } from '@nestjs/graphql';
import { IsString } from 'class-validator';

@InputType()
export class Ticket {
    @Field()
    @IsString()
    PNR_Id: string;
}
