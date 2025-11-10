import { Column, Index } from 'typeorm';
import { Field, ObjectType } from '@nestjs/graphql';
import { CommonEntity } from '@/common/entities/common.entity';
import {
    IsEmail,
    IsEnum,
    IsMobilePhone,
    IsNumber,
    IsOptional,
    IsPhoneNumber,
    IsString,
    Length,
    MaxLength,
    MinLength,
} from 'class-validator';
import { UserGender } from '@/common/enum/user.enum';

@ObjectType()
export abstract class CommonUserEntity extends CommonEntity {
    @Field(() => String, { nullable: true })
    @Column({ name: 'email', type: 'varchar', nullable: false, unique: true })
    @IsEmail()
    @MinLength(5)
    @MaxLength(255)
    @Index()
    email: string;

    @Column({ name: 'hashed_password', type: 'char', length: 60 })
    @IsString()
    @Length(60)
    hashedPassword: string;

    @Field(() => String, { nullable: true })
    @Column({ name: 'phone', type: 'varchar', nullable: true })
    @IsOptional()
    @IsMobilePhone()
    phone?: string;

    @Field(() => String, { nullable: true })
    @Column({ name: 'secondary_email', type: 'varchar', nullable: true })
    @IsOptional()
    @IsEmail()
    secondaryEmail?: string;

    @Field(() => String, { nullable: true })
    @Column({ name: 'secondary_phone', type: 'varchar', nullable: true })
    @IsOptional()
    @IsMobilePhone()
    secondaryPhone?: string;

    @Field(() => Boolean, { nullable: true })
    @Column({ name: 'is_email_verified', type: 'boolean', nullable: false, default: false })
    @IsOptional()
    isEmailVerified?: boolean;

    @Field(() => Boolean, { nullable: true })
    @Column({ name: 'is_blocked', type: 'boolean', nullable: false, default: false })
    @IsOptional()
    isBlocked?: boolean;

    // @Field(() => Number, { nullable: true })
    // @Column({ name: 'block_expire_timestamp', type: 'bigint', nullable: true })
    // @IsOptional()
    // @IsNumber()
    // blockExpireTimestamp?: number | null;

    @Field(() => Number, { nullable: true })
    @Column({ name: 'block_expire_timestamp', type: 'bigint', nullable: true })
    blockExpireTimestamp: number | null;

    @Field(() => Boolean, { nullable: true })
    @Column({ name: 'is_phone_verified', type: 'boolean', nullable: false, default: false })
    @IsOptional()
    isPhoneVerified?: boolean;

    @Field(() => Boolean, { nullable: true })
    @Column({ name: 'two_factor_enabled', type: 'boolean', nullable: false, default: false })
    @IsOptional()
    twoFactorEnabled?: boolean;

    @Field(() => UserGender, { nullable: true })
    @Column({ name: 'gender', type: 'enum', enum: UserGender, nullable: true })
    @IsOptional()
    @IsEnum(UserGender)
    gender?: UserGender;

    @Field(() => Number, { nullable: true })
    @Column({ name: 'date_of_birth', type: 'bigint', nullable: true })
    @IsOptional()
    @IsNumber()
    dateOfBirth?: number;

    @Field(() => String, { nullable: true })
    @Column({ name: 'nationality', type: 'varchar', nullable: true })
    @IsOptional()
    @IsString()
    @MaxLength(100)
    nationality?: string;

    @Field(() => String, { nullable: true })
    @Column({ name: 'address', type: 'varchar', nullable: true })
    @IsOptional()
    @IsString()
    @MaxLength(255)
    address?: string;

    @Field(() => [String], { nullable: true })
    @Column({ type: 'simple-array', nullable: true })
    permissions?: string[];
}
