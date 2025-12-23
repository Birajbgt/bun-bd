import { Field, ObjectType } from '@nestjs/graphql';
import { IsNotEmpty, IsString, IsOptional, IsDateString, IsNumber, IsMobilePhone } from 'class-validator';
import { CommonEntity } from '@/common/entities/common.entity';
import { Column, Entity } from 'typeorm';

@Entity('heli_packages_booking')
@ObjectType()
export class HeliPackageBooking extends CommonEntity {
    @Field(() => String)
    @Column({ type: 'varchar', length: 255, name: 'first_name' })
    @IsNotEmpty()
    @IsString()
    firstName: string;

    @Field(() => String, { nullable: true })
    @Column({ type: 'varchar', length: 255, name: 'middle_name', nullable: true })
    @IsOptional()
    @IsString()
    middleName: string;

    @Field(() => String)
    @Column({ type: 'varchar', length: 255, name: 'last_name' })
    @IsNotEmpty()
    @IsString()
    lastName: string;

    @Field(() => String)
    @Column({ type: 'text' })
    @IsNotEmpty()
    @IsString()
    email: string;

    @Field(() => String)
    @Column({ name: 'phone_number', type: 'varchar', nullable: true })
    @IsNotEmpty()
    @IsMobilePhone()
    phoneNumber: string;

    @Field(() => String, { nullable: true })
    @Column({ type: 'varchar', length: 100, nullable: true, name: 'package_type' })
    @IsOptional()
    @IsString()
    packageType?: string;

    @Field(() => String)
    @Column({ type: 'text' })
    @IsDateString()
    date: string;

    @Field(() => String, { nullable: true })
    @Column('varchar', { name: 'currency', nullable: true })
    currency: string;

    @Field(() => Number, { nullable: true })
    @Column({ type: 'decimal', nullable: true })
    @IsNumber()
    price: number;

    @Field(() => Number)
    @Column({ type: 'int', name: 'number_of_person' })
    @IsNumber()
    numberOfPerson: number;

    @Field(() => String)
    @Column({ name: 'package_id' })
    @IsNotEmpty()
    @IsString()
    packageId: string;

    @Field(() => String, { nullable: true })
    @Column({ name: 'title', type: 'text', nullable: true })
    @IsNotEmpty()
    @IsString()
    title: string;

    @Field(() => String, { nullable: true })
    @Column({ name: 'description', type: 'text', nullable: true })
    @IsNotEmpty()
    @IsString()
    description: string;
}
