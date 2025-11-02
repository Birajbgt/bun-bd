import { Field, ObjectType } from '@nestjs/graphql';
import { IsNotEmpty, IsString, IsOptional, IsArray, IsDateString, IsNumber } from 'class-validator';
import { CommonEntity } from '@/common/entities/common.entity';
import { Column, Entity } from 'typeorm';

@Entity('heli_packages_booking')
@ObjectType()
export class HeliPackageBooking extends CommonEntity {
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
    @Column({ type: 'varchar', length: 100, nullable: true })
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
    @Column({ type: 'int' })
    @IsNumber()
    numberOfPerson: number;
}
