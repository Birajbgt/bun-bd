import { Field, ID, ObjectType } from '@nestjs/graphql';
import { IsEmail, Length, MinLength } from 'class-validator';
import { Column, Entity, PrimaryGeneratedColumn, Index } from 'typeorm';

@Entity()
@ObjectType()
export class User {
    @Field(() => ID, { nullable: false })
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Field(() => String, { nullable: false })
    @Column({ type: 'varchar', nullable: false, unique: true })
    @IsEmail()
    @Index()
    @MinLength(5)
    email: string;

    role: string;

    @Field(() => String, { nullable: false })
    @Column({ type: 'varchar', nullable: false })
    @Length(2, 55)
    firstName: string;

    @Field(() => String, { nullable: false })
    @Column({ type: 'varchar', nullable: false })
    @Length(2, 55)
    lastName: string;

    @Field(() => Number)
    @Column({ type: 'bigint', nullable: false })
    createdAt: number;

    @Field(() => Number)
    @Column({ type: 'bigint', nullable: false })
    updatedAt: number;
}
