import { Field, ObjectType } from '@nestjs/graphql';
import { IsNotEmpty, IsString, IsOptional, IsArray, IsDateString, IsNumber } from 'class-validator';
import { CommonEntity } from '@/common/entities/common.entity';
import { Column, Entity } from 'typeorm';
import { FaqItem, GroupDiscount, Note, TripReview } from '@/trip/entity/trip.entity';

@Entity('heli_packages')
@ObjectType()
export class HeliPackage extends CommonEntity {
    @Field(() => String, { nullable: true })
    @Column({ type: 'varchar', length: 255, unique: true, name: 'slug_url', nullable: true })
    @IsString()
    slugUrl?: string;

    @Field(() => String)
    @Column({ type: 'varchar', length: 255 })
    @IsNotEmpty()
    @IsString()
    title: string;

    @Field(() => String)
    @Column({ type: 'text' })
    @IsNotEmpty()
    @IsString()
    description: string;

    @Field(() => String, { nullable: true })
    @Column({ type: 'varchar', length: 100, nullable: true, name: 'package_type' })
    @IsOptional()
    @IsString()
    packageType?: string;

    @Field(() => [String])
    @Column({ type: 'text', array: true })
    @IsArray()
    @IsDateString({}, { each: true })
    dates: string[];

    @Field(() => String)
    @Column('varchar', { name: 'currency' })
    currency: string;

    @Field(() => Number)
    @Column({ type: 'decimal' })
    @IsNumber()
    price: number;

    @Field(() => Number)
    @Column({ type: 'int', name: 'number_of_person' })
    @IsNumber()
    numberOfPerson: number;

    @Column('jsonb', { default: [], nullable: true })
    @Field(() => [String])
    safety: string[];

    @Column('jsonb', { default: [] })
    @Field(() => [schedule])
    schedule: schedule[];

    @Column('jsonb', { nullable: true, default: [], name: 'group_discount' })
    @Field(() => [GroupDiscount], { nullable: true })
    groupDiscounts?: GroupDiscount[];

    @Field(() => [String], { nullable: true })
    @Column({ name: 'image_url', type: 'jsonb', nullable: false, default: [] })
    imageUrl: string[];

    @Column({ type: 'jsonb', name: 'notes', default: [] })
    @Field(() => [Note])
    notes: Note[];

    @Column('jsonb', { default: [], nullable: true })
    @Field(() => [String])
    include: string[];

    @Column('jsonb', { default: [], name: 'not_include', nullable: true })
    @Field(() => [String])
    notInclude: string[];

    @Column('jsonb', { default: [], nullable: true })
    @Field(() => [FaqItem], { nullable: true })
    faq?: FaqItem[];

    @Field(() => Boolean, { nullable: true })
    @Column({ type: 'boolean', default: false })
    featured?: boolean;

    @Column('jsonb', { nullable: true, default: [], name: 'review' })
    @Field(() => TripReview, { nullable: true })
    review?: TripReview;
}

@ObjectType()
export class schedule {
    @Field(() => String)
    timeLine: string;

    @Field(() => String)
    activity: string;
}
