import { AccountType, Gender, Role } from '@/common/enum/user.enum';
import { Field, ObjectType } from '@nestjs/graphql';
import {
    IsEmail,
    IsEnum,
    IsNumber,
    IsOptional,
    IsPhoneNumber,
    IsString,
    MaxLength,
    MinLength,
} from 'class-validator';
import { Column, Entity, Index } from 'typeorm';
import { CommonEntity } from '@/common/entities/common.entity';

@Entity()
@ObjectType()
export class UserEntity extends CommonEntity {
    @Field(() => String)
    @Column({ type: 'varchar', nullable: false, unique: true })
    @IsEmail()
    @MinLength(5)
    @Index()
    email: string;

    @Field(() => String)
    @Column({ type: 'varchar', nullable: false })
    @MinLength(2)
    @MaxLength(50)
    firstName: string;

    @Field(() => String, { nullable: true })
    @Column({ type: 'varchar', nullable: true })
    @IsOptional()
    @MinLength(2)
    @MaxLength(50)
    middleName?: string;

    @Field(() => String)
    @Column({ type: 'varchar', nullable: false })
    @MinLength(2)
    @MaxLength(50)
    lastName: string;

    @Column({ type: 'varchar', nullable: false })
    @IsString()
    hashedPassword: string;

    @Field(() => Role)
    @Column({ type: 'enum', enum: Role, nullable: false })
    @IsEnum(Role)
    role: Role;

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

    @Field(() => String)
    @Column({ type: 'varchar', nullable: false })
    @IsString()
    nationality: string;

    @Field(() => String)
    @Column({ type: 'varchar', nullable: false })
    @IsString()
    address: string;

    @Field(() => AccountType)
    @Column({ type: 'enum', enum: AccountType, default: AccountType.WEB })
    @IsEnum(AccountType)
    accountType: AccountType;

    @Field(() => Boolean)
    @Column({ type: 'boolean', default: false })
    isEmailVerified: boolean;

    @Field(() => Boolean)
    @Column({ type: 'boolean', default: false })
    isPhoneVerified: boolean;
}
