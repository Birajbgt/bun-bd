import { Field, InputType, ObjectType } from '@nestjs/graphql';
import { IsNotEmpty, IsString, IsNumber, IsArray, IsDateString, IsOptional, IsMobilePhone } from 'class-validator';
import { CommonResponse, PaginationRequest } from '@/common/schemas/common.schema';
import { HeliPackage } from '@/heli/entity/heli.entity';
import { HeliPackageBooking } from '@/heli/entity/heli-booking.entity';
import {
    FaqItemInput,
    GroupDiscountInput,
    Notes,
    TripReviewInput,
    TripReviewOutput,
    UpdateReview,
} from '@/trip/trip.schema';

@InputType()
export class schedules {
    @Field(() => String)
    @IsOptional()
    @IsString()
    timeLine: string;

    @Field(() => String)
    @IsOptional()
    @IsString()
    activity: string;
}

@InputType()
export class CreateHeliPackageRequest {
    @Field(() => String, { nullable: true })
    @IsOptional()
    @IsString()
    slugUrl?: string;

    @Field(() => String)
    @IsNotEmpty()
    @IsString()
    title: string;

    @Field(() => String)
    @IsNotEmpty()
    @IsString()
    description: string;

    @Field(() => String, { nullable: true })
    @IsOptional()
    @IsString()
    packageType?: string;

    @Field(() => [String])
    @IsArray()
    @IsDateString({}, { each: true })
    dates: string[];

    @Field()
    @IsString()
    currency: string;

    @Field(() => Number)
    @IsNumber()
    price: number;

    @Field(() => Number)
    @IsNumber()
    numberOfPerson: number;

    @Field(() => [schedules])
    @IsArray()
    schedule: schedules[];

    @Field(() => [FaqItemInput], { nullable: true })
    @IsOptional()
    @IsArray()
    faq?: FaqItemInput[];

    @Field(() => [String])
    @IsNotEmpty()
    imageUrl: string[];

    @Field(() => TripReviewInput, { nullable: true })
    @IsOptional()
    review?: TripReviewInput;

    @Field(() => [Notes])
    @IsOptional()
    notes: Notes[];

    @Field(() => [GroupDiscountInput], { nullable: true })
    @IsOptional()
    @IsArray()
    groupDiscounts?: GroupDiscountInput[];

    @Field(() => [String], { nullable: true })
    @IsOptional()
    @IsArray()
    include?: string[];

    @Field(() => [String], { nullable: true })
    @IsOptional()
    @IsArray()
    notInclude?: string[];
}

@ObjectType()
export class GetHeliPackageByIdResponse extends CommonResponse {
    @Field(() => HeliPackage, { nullable: true })
    package?: HeliPackage;
}
@ObjectType()
export class GetAllHeliPackageResponse extends CommonResponse {
    @Field(() => [HeliPackage])
    packages: HeliPackage[];
    @Field(() => Number)
    total: number;
}
@InputType()
export class UpdateHeliPackageRequest {
    @Field(() => String)
    @IsNotEmpty()
    @IsString()
    id: string;

    @Field(() => String, { nullable: true })
    @IsOptional()
    @IsString()
    slugUrl?: string;

    @Field(() => String, { nullable: true })
    @IsOptional()
    @IsString()
    title?: string;

    @Field(() => String, { nullable: true })
    @IsOptional()
    @IsString()
    description?: string;

    @Field(() => String, { nullable: true })
    @IsOptional()
    @IsString()
    packageType?: string;

    @Field(() => [String], { nullable: true })
    @IsOptional()
    @IsArray()
    @IsDateString({}, { each: true })
    dates?: string[];

    @Field(() => String, { nullable: true })
    @IsOptional()
    @IsString()
    currency?: string;

    @Field(() => Number, { nullable: true })
    @IsOptional()
    @IsNumber()
    price?: number;

    @Field(() => Number, { nullable: true })
    @IsOptional()
    @IsNumber()
    numberOfPerson?: number;

    @Field(() => [schedules], { nullable: true })
    @IsArray()
    schedule: schedules[];

    @Field(() => [String], { nullable: true })
    @IsOptional()
    imageUrl?: string[];

    @Field(() => [FaqItemInput], { nullable: true })
    @IsOptional()
    @IsArray()
    faq?: FaqItemInput[];

    @Field(() => TripReviewInput, { nullable: true })
    @IsOptional()
    review?: TripReviewInput;

    @Field(() => [Notes])
    @IsOptional()
    notes: Notes[];

    @Field(() => [GroupDiscountInput], { nullable: true })
    @IsOptional()
    @IsArray()
    groupDiscounts?: GroupDiscountInput[];

    @Field(() => [String], { nullable: true })
    @IsOptional()
    @IsArray()
    include?: string[];

    @Field(() => [String], { nullable: true })
    @IsOptional()
    @IsArray()
    notInclude?: string[];
}

@InputType()
export class BookHeliPackageRequest {
    @Field(() => String)
    @IsNotEmpty()
    @IsString()
    packageId: string;

    @Field(() => String)
    @IsNotEmpty()
    @IsString()
    firstName: string;

    @Field(() => String, { nullable: true })
    @IsOptional()
    @IsString()
    middleName: string;

    @Field(() => String)
    @IsNotEmpty()
    @IsString()
    lastName: string;

    @Field(() => String)
    @IsNotEmpty()
    @IsString()
    email: string;

    @Field(() => String)
    @IsNotEmpty()
    @IsMobilePhone()
    phoneNumber: string;

    @Field(() => String)
    @IsDateString()
    date: string;

    @Field(() => Number)
    @IsNumber()
    numberOfPerson: number;
}

@ObjectType()
export class GetAllBookedHeliResponse extends CommonResponse {
    @Field(() => [HeliPackageBooking])
    booking: HeliPackageBooking[];
    @Field(() => Number)
    total: number;
}
@ObjectType()
export class GetBookingHeliByIdResponse extends CommonResponse {
    @Field(() => HeliPackageBooking, { nullable: true })
    package?: HeliPackageBooking;
}

@InputType()
export class GetBookedHeliInput extends PaginationRequest {
    @Field(() => String, { nullable: true })
    @IsOptional()
    id: string;
}

@ObjectType()
export class HeliReviewOutput extends TripReviewOutput {}

@InputType()
export class UpdateHeliReview extends UpdateReview {}

@ObjectType()
export class HeliPackageOutput extends CommonResponse {
    @Field(() => HeliPackage, { nullable: true })
    package?: HeliPackage;
}
