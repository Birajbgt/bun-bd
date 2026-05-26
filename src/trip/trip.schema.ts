import { Field, InputType, Int, ObjectType } from '@nestjs/graphql';
import {
    IsArray,
    IsBoolean,
    IsDateString,
    IsEnum,
    IsMobilePhone,
    IsNotEmpty,
    IsNumber,
    IsOptional,
    IsString,
    MaxLength,
    MinLength,
    ValidateNested,
} from 'class-validator';
import { CommonResponse, PaginationRequest } from '@/common/schemas/common.schema';
import { TripEntity, TripReview } from '@/trip/entity/trip.entity';
import { TripBooking } from '@/trip/entity/trip-booking.entity';
import { TripCategory, TripDifficulty } from '@/common/enum/trip.enum';
import { DomainEnum } from '@/common/enum/domain.enum';
import { Type } from 'class-transformer';
import { FaqCategoryEnum } from '@/common/enum/faq.enum';

@InputType()
export class ItineraryItemInput {
    @Field(() => String)
    @IsOptional()
    @IsString()
    title: string;

    @Field(() => String)
    @IsOptional()
    @IsString()
    description: string;
}
@ObjectType()
export class FaqItem {
    @Field(() => String)
    question: string;

    @Field(() => String, { nullable: true })
    answer?: string;
}

@InputType()
export class FacilitiesItemInput {
    @Field(() => String)
    @IsOptional()
    @IsString()
    title: string;

    @Field(() => String)
    @IsOptional()
    @IsString()
    description: string;
}

@InputType()
export class ReviewInput {
    @Field(() => String)
    title: string;

    @Field(() => String)
    @IsString()
    description: string;

    @Field(() => [String], { nullable: true })
    @IsArray()
    @IsOptional()
    image?: string[];
}

@InputType()
export class UserReviewInput {
    @Field(() => String)
    @IsOptional()
    userName: string;

    @Field(() => String)
    @IsString()
    userImage: string;

    @Field(() => Number)
    @IsNumber()
    rating: number;

    @Field(() => ReviewInput)
    @IsOptional()
    @Type(() => ReviewInput)
    review: ReviewInput;

    @Field(() => String)
    @IsString()
    createdAt: string;
}
@InputType()
export class TripReviewInput {
    @Field(() => Number)
    @IsNumber()
    totalReview: number;

    @Field(() => Number)
    @IsNumber()
    guideRating: number;

    @Field(() => Number)
    @IsNumber()
    averageRating: number;

    @Field(() => Number)
    @IsNumber()
    transport: number;

    @Field(() => Number)
    @IsNumber()
    valueForMoney: number;

    @Field(() => Number)
    @IsNumber()
    safetyRating: number;

    @Field(() => [UserReviewInput], { nullable: true })
    @IsOptional()
    @ValidateNested({ each: true })
    @Type(() => UserReviewInput)
    userReview?: UserReviewInput[];
}

@InputType()
export class Notes {
    @Field(() => String)
    @IsOptional()
    @IsString()
    title: string;

    @Field(() => String)
    @IsOptional()
    @IsString()
    description: string;
}

@InputType()
export class TripInput {
    @Field(() => String, { nullable: true })
    @IsOptional()
    @IsString()
    slugUrl: string;

    @Field(() => String)
    @IsNotEmpty()
    @IsString()
    title: string;

    @Field(() => String)
    @IsNotEmpty()
    @IsString()
    description: string;

    @Field(() => TripCategory)
    @IsNotEmpty()
    category?: TripCategory;

    @Field(() => DomainEnum)
    @IsNotEmpty()
    domain?: DomainEnum;

    @Field(() => Number)
    @IsNotEmpty()
    @IsNumber()
    price: number;

    @Field(() => String)
    @IsNotEmpty()
    @IsString()
    @MaxLength(3)
    @MinLength(3)
    currency: string;

    @Field(() => [String], { nullable: true })
    @IsOptional()
    @IsArray()
    @IsDateString({}, { each: true })
    dates?: string[];

    @Field(() => Boolean, { nullable: true })
    @IsOptional()
    @IsBoolean()
    freeCancellation?: boolean;

    @Field(() => Boolean, { nullable: true })
    @IsOptional()
    @IsBoolean()
    payLater?: boolean;

    @Field(() => String)
    @IsNotEmpty()
    @IsString()
    destinationCity: string;

    @Field(() => String)
    @IsNotEmpty()
    @IsString()
    destinationCountry: string;

    @Field(() => [FacilitiesItemInput])
    @IsArray()
    facilities: FacilitiesItemInput[];

    @Field(() => [ItineraryItemInput])
    @IsArray()
    itinerary: ItineraryItemInput[];

    @Field(() => [String])
    @IsArray()
    @IsOptional()
    activity?: string[];

    @Field(() => [String])
    @IsArray()
    @IsOptional()
    include?: string[];

    @Field(() => [String])
    @IsArray()
    @IsOptional()
    notInclude?: string[];

    @Field(() => [String])
    @IsArray()
    @IsOptional()
    safety?: string[];

    @Field(() => String)
    @IsOptional()
    @IsString()
    meetingPoint: string;

    @Field(() => String)
    @IsOptional()
    @IsString()
    duration: string;

    @Field(() => [String], { nullable: true })
    @IsOptional()
    images?: string[];

    @Field(() => Boolean, { nullable: true })
    @IsOptional()
    @IsBoolean()
    publish?: boolean;
    @Field(() => [FaqItemInput], { nullable: true })
    @IsOptional()
    @IsArray()
    faq?: FaqItemInput[];

    @Field(() => [GroupDiscountInput], { nullable: true })
    @IsOptional()
    @IsArray()
    groupDiscounts?: GroupDiscountInput[];
    @Field(() => TripReviewInput, { nullable: true })
    @IsOptional()
    review?: TripReviewInput;

    @Field(() => [Notes])
    @IsOptional()
    notes: Notes[];

    @Field(() => Boolean, { nullable: true })
    @IsOptional()
    @IsBoolean()
    featured?: boolean;

    @Field(() => [String], { nullable: true })
    @IsOptional()
    altitudeImages?: string[];

    @Field(() => [String], { nullable: true })
    @IsOptional()
    routeImages?: string[];

    @Field(() => Number, { nullable: true })
    @IsOptional()
    @IsNumber()
    altitude?: number;

    @Field(() => TripDifficulty, { nullable: true })
    @IsOptional()
    @IsEnum(TripDifficulty)
    difficulty?: TripDifficulty;
}

@ObjectType()
export class GroupDiscount {
    @Field(() => String)
    numberOfPeople: string;

    @Field(() => String)
    pricePerPerson: string;
}

@InputType()
export class GroupDiscountInput {
    @Field(() => String)
    @IsNotEmpty()
    @IsString()
    numberOfPeople: string;

    @Field(() => String)
    @IsNotEmpty()
    @IsString()
    pricePerPerson: string;
}

@InputType()
export class FaqItemInput {
    @Field(() => String)
    @IsNotEmpty()
    @IsString()
    question: string;

    @Field(() => String)
    @IsNotEmpty()
    @IsString()
    answer?: string;

    @Field(() => FaqCategoryEnum)
    @IsEnum(FaqCategoryEnum)
    category?: FaqCategoryEnum;
}

@InputType()
export class GetTripInput extends PaginationRequest {
    @Field(() => Boolean, { nullable: true })
    @IsOptional()
    @IsBoolean()
    publish?: boolean;

    @Field(() => Boolean, { nullable: true })
    @IsOptional()
    @IsBoolean()
    featured?: boolean;

    @Field(() => TripCategory, { nullable: true })
    @IsOptional()
    category: TripCategory;

    @Field(() => DomainEnum, { nullable: true })
    @IsOptional()
    domain: DomainEnum;
}

@InputType()
export class UpdateTripInput {
    @Field(() => String)
    @IsNotEmpty()
    @IsString()
    id: string;

    @Field(() => String, { nullable: true })
    @IsOptional()
    @IsString()
    slugUrl?: string;

    @Field(() => String)
    @IsOptional()
    @IsString()
    title: string;

    @Field(() => String)
    @IsOptional()
    @IsString()
    description: string;

    @Field(() => TripCategory, { nullable: true })
    @IsOptional()
    category?: TripCategory;

    @Field(() => Number)
    @IsOptional()
    @IsNumber()
    price: number;

    @Field(() => DomainEnum)
    @IsOptional()
    domain?: DomainEnum;

    @Field(() => String)
    @IsOptional()
    @IsString()
    currency: string;

    @Field(() => [String], { nullable: true })
    @IsOptional()
    @IsArray()
    @IsDateString({}, { each: true })
    dates?: string[];

    @Field(() => Boolean, { nullable: true })
    @IsOptional()
    @IsBoolean()
    freeCancellation?: boolean;

    @Field(() => Boolean, { nullable: true })
    @IsOptional()
    @IsBoolean()
    payLater?: boolean;

    @Field(() => String)
    @IsOptional()
    @IsString()
    destinationCity: string;

    @Field(() => String)
    @IsOptional()
    @IsString()
    destinationCountry: string;

    @Field(() => [FacilitiesItemInput])
    @IsArray()
    facilities: FacilitiesItemInput[];

    @Field(() => [ItineraryItemInput])
    @IsArray()
    itinerary: ItineraryItemInput[];

    @Field(() => [String], { nullable: true })
    @IsOptional()
    @IsArray()
    activity?: string[];

    @Field(() => [String], { nullable: true })
    @IsOptional()
    @IsArray()
    include?: string[];

    @Field(() => [String], { nullable: true })
    @IsOptional()
    @IsArray()
    notInclude?: string[];

    @Field(() => [String], { nullable: true })
    @IsOptional()
    @IsArray()
    safety?: string[];

    @Field(() => String, { nullable: true })
    @IsOptional()
    @IsString()
    meetingPoint?: string;

    @Field(() => String, { nullable: true })
    @IsOptional()
    @IsString()
    duration?: string;

    @Field(() => [String], { nullable: true })
    @IsOptional()
    images?: string[];

    @Field(() => [FaqItemInput], { nullable: true })
    @IsOptional()
    @IsArray()
    faq?: FaqItemInput[];

    @Field(() => [GroupDiscountInput], { nullable: true })
    @IsOptional()
    @IsArray()
    groupDiscounts?: GroupDiscountInput[];

    @Field(() => Boolean, { nullable: true })
    @IsOptional()
    @IsBoolean()
    publish?: boolean;

    @Field(() => TripReviewInput, { nullable: true })
    @IsOptional()
    review?: TripReviewInput;

    @Field(() => [Notes])
    @IsOptional()
    notes: Notes[];

    @Field(() => Boolean, { nullable: true })
    @IsOptional()
    @IsBoolean()
    featured?: boolean;

    @Field(() => [String], { nullable: true })
    @IsOptional()
    altitudeImages?: string[];

    @Field(() => [String], { nullable: true })
    @IsOptional()
    routeImages?: string[];

    @Field(() => Number, { nullable: true })
    @IsOptional()
    @IsNumber()
    altitude?: number;

    @Field(() => TripDifficulty, { nullable: true })
    @IsOptional()
    @IsEnum(TripDifficulty)
    difficulty?: TripDifficulty;
}

@ObjectType()
export class TripListOutput {
    @Field(() => [TripEntity])
    data: TripEntity[];

    @Field(() => Int)
    total: number;
}

@ObjectType()
export class TripListQueryOutput extends CommonResponse {
    @Field(() => [TripEntity], { nullable: true })
    items: TripEntity[] | null;

    @Field(() => Int)
    total: number;
}
@ObjectType()
export class TripOutput extends CommonResponse {
    @Field(() => TripEntity, { nullable: true })
    trip?: TripEntity | null;
}

@ObjectType()
export class TripReviewOutput extends CommonResponse {
    @Field(() => TripReview, { nullable: true })
    review?: TripReview | null;
}
@InputType()
export class BookTripRequest {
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
    @MinLength(10)
    @MaxLength(50)
    phone: string;

    @Field(() => String, { nullable: true })
    @IsOptional()
    @IsString()
    tripId?: string;

    @Field(() => String)
    @IsDateString()
    date: string;

    @Field(() => Number)
    @IsNumber()
    numberOfPerson: number;
}

@InputType()
export class GetBookedTripInput extends PaginationRequest {
    @Field(() => String, { nullable: true })
    @IsOptional()
    id: string;
}

@ObjectType()
export class TripBookingOutput extends CommonResponse {
    @Field(() => TripBooking, { nullable: true })
    booking?: TripBooking | null;
}
@ObjectType()
export class GetAllBookedTripResponse extends CommonResponse {
    @Field(() => [TripBooking])
    booking: TripBooking[];
    @Field(() => Number)
    total: number;
}

@InputType()
export class UpdateReview {
    @Field(() => String)
    @IsString()
    id: string;

    @Field(() => TripReviewInput)
    @IsOptional()
    @ValidateNested()
    @Type(() => TripReviewInput)
    review?: TripReviewInput;
}
