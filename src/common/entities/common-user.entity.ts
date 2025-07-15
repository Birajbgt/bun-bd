import { Column, Entity, Index } from 'typeorm';
import { Field, ObjectType } from '@nestjs/graphql';
import { CommonEntity } from '@/common/entities/common.entity';
import { IsEmail, IsEnum, IsNumber, IsOptional, IsPhoneNumber, IsString, MaxLength, MinLength } from 'class-validator';
import { UserGender } from '@/common/enum/user.enum';

@Entity()
@ObjectType()
export class CommonUserEntity extends CommonEntity {
    @Field(() => String)
    @Column({ type: 'varchar', nullable: false, unique: true })
    @IsEmail()
    @MinLength(5)
    @MaxLength(255)
    @Index()
    email: string;

    @Column({ type: 'varchar', nullable: false })
    @IsString()
    @MinLength(8)
    @MaxLength(255)
    hashedPassword: string;

    @Field(() => String, { nullable: true })
    @Column({ type: 'varchar', nullable: true })
    @IsOptional()
    @IsPhoneNumber()
    phone?: string;

    @Field(() => String, { nullable: true })
    @Column({ type: 'varchar', nullable: true })
    @IsOptional()
    @IsEmail()
    secondaryEmail?: string;

    @Field(() => String, { nullable: true })
    @Column({ type: 'varchar', nullable: true })
    @IsOptional()
    @IsPhoneNumber()
    secondaryPhone?: string;

    @Field(() => Boolean)
    @Column({ type: 'boolean', nullable: false, default: false })
    @IsOptional()
    isEmailVerified?: boolean;

    @Field(() => Boolean)
    @Column({ type: 'boolean', nullable: false, default: false })
    @IsOptional()
    isPhoneVerified?: boolean;

    @Field(() => UserGender, { nullable: true })
    @Column({ type: 'enum', enum: UserGender, nullable: true })
    @IsOptional()
    @IsEnum(UserGender)
    gender?: UserGender;

    @Field(() => Number, { nullable: true })
    @Column({ type: 'bigint', nullable: true })
    @IsOptional()
    @IsNumber()
    dateOfBirth?: number;

    @Field(() => String, { nullable: true })
    @Column({ type: 'varchar', nullable: true })
    @IsOptional()
    @IsString()
    @MaxLength(100)
    nationality?: string;

    @Field(() => String, { nullable: true })
    @Column({ type: 'varchar', nullable: true })
    @IsOptional()
    @IsString()
    @MaxLength(255)
    address?: string;
}
