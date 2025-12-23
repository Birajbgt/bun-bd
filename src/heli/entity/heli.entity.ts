import { Field, ObjectType } from '@nestjs/graphql';
import { IsNotEmpty, IsString, IsOptional, IsArray, IsDateString, IsNumber } from 'class-validator';
import { CommonEntity } from '@/common/entities/common.entity';
import { Column, Entity } from 'typeorm';
import { ItineraryItem } from '@/trip/entity/trip.entity';

@Entity('heli_packages')
@ObjectType()
export class HeliPackage extends CommonEntity {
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

    @Column('jsonb', { default: [] })
    @Field(() => [schedule])
    schedule: schedule[];

    @Field(() => String, { nullable: true })
    @Column({ name: 'image_url', type: 'varchar', nullable: false, default: '' })
    imageUrl: string;
}

@ObjectType()
export class schedule {
    @Field(() => String)
    timeLine: string;

    @Field(() => String)
    activity: string;
}
