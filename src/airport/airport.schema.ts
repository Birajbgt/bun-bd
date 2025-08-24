import { Field, InputType, Int, ObjectType } from '@nestjs/graphql';
import { IsNumber, IsString } from 'class-validator';

@ObjectType()
export class AirportDto {
    @Field()
    code: string;

    @Field()
    airport: string;

    @Field()
    location: string;
}

@ObjectType()
export class PaginatedAirportsDto {
    @Field(() => [AirportDto])
    data: AirportDto[];

    @Field(() => Int)
    total: number;

    @Field(() => Int)
    page: number;

    @Field(() => Int)
    size: number;
}

@InputType()
export class AirportInputDto {
    @Field({ nullable: true })
    @IsString()
    searchQuery?: string;

    @Field(() => Int, { defaultValue: 0 })
    @IsNumber()
    page?: number;

    @Field(() => Int, { defaultValue: 10 })
    @IsNumber()
    size?: number;
}
