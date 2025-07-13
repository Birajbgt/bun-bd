import { Column, Entity, Index } from 'typeorm';
import { Field, ObjectType } from '@nestjs/graphql';
import { CommonEntity } from '@/common/entities/common.entity';
import {
    IsEmail,
    IsEnum,
    IsNumber,
    IsPhoneNumber,
    IsString,
    MinLength,
} from 'class-validator';
import { Gender } from '@/common/enum/user.enum';

@Entity()
@ObjectType()
export class CommonUserEntity extends CommonEntity {
    @Field(() => String)
    @Column({ type: 'varchar', nullable: false, unique: true })
    @IsEmail()
    @MinLength(5)
    @Index()
    email: string;

    @Column({ type: 'varchar', nullable: false })
    @IsString()
    hashedPassword: string;

    @Field(() => String)
    @Column({ type: 'varchar', nullable: false })
    @IsPhoneNumber()
    phone: string;

    @Field(() => String)
    @Column({ type: 'varchar', nullable: false })
    @IsEmail()
    secondaryEmail: string;

    @Field(() => String)
    @Column({ type: 'varchar', nullable: false })
    @IsPhoneNumber()
    secondaryPhone: string;

    @Field(() => Boolean)
    @Column({ type: 'boolean', default: false })
    isEmailVerified: boolean;

    @Field(() => Boolean)
    @Column({ type: 'boolean', default: false })
    isPhoneVerified: boolean;

    @Field(() => Gender)
    @Column({ type: 'enum', enum: Gender, nullable: false })
    @IsEnum(Gender)
    gender: Gender;

    @Field(() => String)
    @Column({ type: 'bigint', nullable: false })
    @IsNumber()
    dateOfBirth: number;

    @Field(() => String)
    @Column({ type: 'varchar', nullable: false })
    @IsString()
    nationality: string;

    @Field(() => String)
    @Column({ type: 'varchar', nullable: false })
    @IsString()
    address: string;
}
