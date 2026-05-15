import { Field, ObjectType } from '@nestjs/graphql';
import {
    IsEmail,
    MinLength,
    MaxLength,
    IsOptional,
    IsPhoneNumber,
    IsMobilePhone,
    IsString,
    IsNumber,
    IsNotEmpty,
    IsEnum,
} from 'class-validator';
import { CommonEntity } from '@/common/entities/common.entity';
import { Column, Entity, Index } from 'typeorm';
import { PackageType } from '@/common/enum/customize.enum';

@Entity('customize-booking')
@ObjectType()
export class CustomizeBookingEntity extends CommonEntity {
    @Field(() => String)
    @Column({ type: 'varchar' })
    name: string;

    @Field(() => String, { nullable: true })
    @Column({ name: 'email', type: 'varchar', nullable: false })
    @IsEmail()
    @MinLength(5)
    @MaxLength(255)
    @Index()
    email: string;

    @Field(() => String, { nullable: true })
    @Column({ name: 'phone', type: 'varchar', nullable: true })
    @IsOptional()
    @IsMobilePhone()
    phone?: string;

    @Field(() => PackageType)
    @Column({ type: 'enum', name: 'package_type', enum: PackageType, default: PackageType.TRIP })
    @IsEnum(PackageType)
    packageType?: PackageType;

    @Field(() => Number)
    @Column({ type: 'int', name: 'number_of_person' })
    @IsNumber()
    numberOfPerson: number;

    @Field(() => String)
    @Column({ name: 'package_id' })
    @IsNotEmpty()
    @IsString()
    packageId: string;

    @Field(() => String)
    @Column({ type: 'varchar' })
    message?: string;
}
