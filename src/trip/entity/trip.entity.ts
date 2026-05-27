import { Entity, Column } from 'typeorm';
import { ObjectType, Field } from '@nestjs/graphql';
import { CommonEntity } from '@/common/entities/common.entity';
import { TripCategory, TripDifficulty } from '@/common/enum/trip.enum';
import { DomainEnum } from '@/common/enum/domain.enum';
import { IsArray, IsDateString, IsString } from 'class-validator';
import { FaqCategoryEnum } from '@/common/enum/faq.enum';

@ObjectType()
export class TripReview {
    @Field(() => Number, { nullable: true })
    totalReview: number;

    @Field(() => Number, { nullable: true })
    guideRating: number;

    @Field(() => Number, { nullable: true })
    averageRating: number;

    @Field(() => Number, { nullable: true })
    transport: number;

    @Field(() => Number, { nullable: true })
    valueForMoney: number;

    @Field(() => Number, { nullable: true })
    safetyRating: number;

    @Field(() => [UserReview], { nullable: true })
    userReview: UserReview[];
}

@ObjectType()
export class UserReview {
    @Field(() => String, { nullable: true })
    userName: string;

    @Field(() => String, { nullable: true })
    userImage: string;

    @Field(() => Review, { nullable: true })
    review: Review | null;

    @Field(() => Number, { nullable: true })
    rating: number;

    @Field(() => String, { nullable: true })
    createdAt: string;
}

@ObjectType()
export class Review {
    @Field(() => String, { nullable: true })
    title: string;

    @Field(() => String, { nullable: true })
    description: string;

    @Field(() => [String], { nullable: true })
    image: string[];
}

@ObjectType()
export class Note {
    @Field(() => String)
    title: string;

    @Field(() => String)
    description: string;
}

@Entity('trips')
@ObjectType()
export class TripEntity extends CommonEntity {
    @Field(() => String, { nullable: true })
    @Column({ type: 'varchar', length: 255, unique: true, name: 'slug_url', nullable: true })
    @IsString()
    slugUrl?: string;

    @Column({ type: 'enum', enum: DomainEnum, default: DomainEnum.AU })
    @Field(() => DomainEnum)
    domain: DomainEnum;

    @Column()
    @Field(() => String)
    title: string;

    @Column({ type: 'text' })
    @Field(() => String)
    description: string;

    @Field(() => [String])
    @Column({ type: 'text', array: true, default: [] })
    @IsArray()
    @IsDateString({}, { each: true })
    dates: string[];

    @Field(() => TripCategory)
    @Column({ type: 'enum', enum: TripCategory, default: TripCategory.TREKKING })
    category: TripCategory;

    @Column({ name: 'price', type: 'float' })
    @Field(() => Number)
    price: number;

    @Column({ type: 'varchar', name: 'currency', length: 3 })
    @Field(() => String)
    currency: string;

    @Column({ type: 'jsonb', name: 'notes', default: [] })
    @Field(() => [Note])
    notes: Note[];

    @Column({ nullable: true, default: false, name: 'free_cancellation' })
    @Field(() => Boolean, { nullable: true })
    freeCancellation?: boolean;

    @Column({ nullable: true, default: false, name: 'pay_later' })
    @Field(() => Boolean, { nullable: true })
    payLater?: boolean;

    @Column({ name: 'destination_city' })
    @Field(() => String)
    destinationCity: string;

    @Column({ name: 'destination_country' })
    @Field(() => String)
    destinationCountry: string;

    @Column({ type: 'jsonb', default: [] })
    @Field(() => [FacilitiesItem])
    facilities: FacilitiesItem[];

    @Column('jsonb', { default: [] })
    @Field(() => [ItineraryItem])
    itinerary: ItineraryItem[];

    @Column('jsonb', { default: [], nullable: true })
    @Field(() => [String])
    activity: string[];

    @Column('jsonb', { default: [], nullable: true })
    @Field(() => [String])
    include: string[];

    @Column('jsonb', { default: [], name: 'not_include', nullable: true })
    @Field(() => [String])
    notInclude: string[];

    @Column('jsonb', { default: [], nullable: true })
    @Field(() => [String])
    safety: string[];

    @Column({ name: 'meeting_point', nullable: true })
    @Field(() => String, { nullable: true })
    meetingPoint: string;

    @Column({ name: 'duration', nullable: true })
    @Field(() => String, { nullable: true })
    duration: string;

    @Column({ type: 'jsonb', default: () => "'[]'" })
    @Field(() => [String])
    images: string[];

    @Column('jsonb', { default: [], nullable: true })
    @Field(() => [FaqItem], { nullable: true })
    faq?: FaqItem[];

    @Column('jsonb', { nullable: true, default: [], name: 'group_discount' })
    @Field(() => [GroupDiscount], { nullable: true })
    groupDiscounts?: GroupDiscount[];

    @Column('jsonb', { nullable: true, default: [], name: 'review' })
    @Field(() => TripReview, { nullable: true })
    review?: TripReview;

    @Field(() => Boolean, { nullable: true })
    @Column({ type: 'boolean', default: false })
    publish?: boolean;

    @Field(() => Boolean, { nullable: true })
    @Column({ type: 'boolean', default: false })
    featured?: boolean;

    @Column({ type: 'jsonb', default: [], name: 'altitude_images' })
    @Field(() => [String])
    altitudeImages: string[];

    @Column({ type: 'jsonb', default: [], name: 'route_images' })
    @Field(() => [String])
    routeImages: string[];

    @Column({ type: 'float', nullable: true })
    @Field(() => Number, { nullable: true })
    altitude?: number;

    @Column({ type: 'enum', enum: TripDifficulty, nullable: true })
    @Field(() => TripDifficulty, { nullable: true })
    difficulty?: TripDifficulty;
}

@ObjectType()
export class GroupDiscount {
    @Field(() => String)
    numberOfPeople: string;

    @Field(() => String)
    pricePerPerson: string;
}

@ObjectType()
export class ItineraryItem {
    @Field(() => String)
    title: string;

    @Field(() => String)
    description: string;
}

@ObjectType()
export class FaqItem {
    @Field(() => String)
    question: string;

    @Field(() => String)
    answer?: string;

    @Field(() => FaqCategoryEnum, { nullable: true })
    category?: FaqCategoryEnum;
}

@ObjectType()
export class FacilitiesItem {
    @Field(() => String)
    title: string;

    @Field(() => String)
    description: string;
}
