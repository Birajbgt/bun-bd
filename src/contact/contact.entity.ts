import { Field, ObjectType } from '@nestjs/graphql';
import { IsEmail, MinLength, MaxLength, IsOptional, IsPhoneNumber } from 'class-validator';
import { CommonEntity } from '@/common/entities/common.entity';
import { Column, Entity, Index } from 'typeorm';

@Entity('contact')
@ObjectType()
export class Contact extends CommonEntity {
    @Field(() => String)
    @Column({ type: 'varchar', unique: true })
    name: string;

    @Field(() => String, { nullable: true })
    @Column({ name: 'email', type: 'varchar', nullable: false, unique: true })
    @IsEmail()
    @MinLength(5)
    @MaxLength(255)
    @Index()
    email: string;

    @Field(() => String, { nullable: true })
    @Column({ name: 'phone', type: 'varchar', nullable: true })
    @IsOptional()
    @IsPhoneNumber()
    phone?: string;

    @Field(() => String)
    @Column({ type: 'varchar' })
    message?: string;
}
