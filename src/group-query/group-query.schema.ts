import { Field, InputType, Int, ObjectType } from '@nestjs/graphql';
import { IsEmail, IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

@InputType()
export class TripDestination {
    @Field(() => String)
    @IsNotEmpty()
    @IsString()
    country: string;
    @Field(() => String)
    @IsString()
    @IsNotEmpty()
    city: string;

    @Field(() => Number)
    @IsNotEmpty()
    @IsNumber({ allowInfinity: false, allowNaN: false, maxDecimalPlaces: 0 })
    startingDate: number;
    @Field(() => Number)
    @IsNumber({ allowInfinity: false, allowNaN: false, maxDecimalPlaces: 0 })
    @IsNotEmpty()
    endingDate: number;
}

@InputType()
export class GroupQueryInput {
    @Field(() => String)
    @IsNotEmpty()
    @IsString()
    name: string;

    @Field(() => String)
    @IsNotEmpty()
    @IsEmail()
    email: string;

    @Field(() => String)
    @IsNotEmpty()
    contactNumber: string;

    @Field(() => [TripDestination])
    @IsNotEmpty()
    tripDestination: TripDestination[];

    @Field(() => String)
    @IsNotEmpty()
    airline: string;

    @Field(() => Number)
    @IsNotEmpty()
    numberOfPassengers: number;

    @Field(() => String, { nullable: true })
    @IsOptional()
    specialRequest?: string;
}

@ObjectType()
export class TripDestinationOutput {
    @Field(() => String)
    id: string;

    @Field()
    country: string;

    @Field()
    city: string;

    @Field()
    startingDate: number;
    @Field()
    endingDate: number;
}

@ObjectType()
export class GroupQueryOutput {
    @Field(() => String)
    id: string;

    @Field()
    name: string;

    @Field()
    email: string;

    @Field()
    contactNumber: string;

    @Field({ nullable: true })
    airline?: string;

    @Field(() => Int)
    numberOfPassengers: number;

    @Field({ nullable: true })
    specialRequest?: string;

    @Field()
    createdBy: string;

    @Field()
    createdByRole: string;

    @Field()
    createdAt: Date;

    @Field({ nullable: true })
    updatedAt?: Date;

    @Field(() => [TripDestinationOutput])
    tripDestinations: TripDestinationOutput[];
}

@ObjectType()
export class GroupQueryListOutput {
    @Field(() => [GroupQueryOutput])
    items: GroupQueryOutput[];

    @Field(() => Int)
    total: number;
}
