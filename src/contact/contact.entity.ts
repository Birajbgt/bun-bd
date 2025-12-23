import { Field, ObjectType } from '@nestjs/graphql';
import { IsEmail, MinLength, MaxLength, IsOptional, IsPhoneNumber, IsMobilePhone } from 'class-validator';
import { CommonEntity } from '@/common/entities/common.entity';
import { Column, Entity, Index } from 'typeorm';

@Entity('contact')
@ObjectType()
export class Contact extends CommonEntity {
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

    @Field(() => String)
    @Column({ type: 'varchar' })
    message?: string;
}
