import { Column, Entity } from 'typeorm';
import { Field, ObjectType } from '@nestjs/graphql';
import { CommonEntity } from '@/common/entities/common.entity';
import { IsEmail, IsMobilePhone, IsOptional, IsPhoneNumber, IsString, MaxLength, MinLength } from 'class-validator';
import { UserRole } from '@/common/enum/user.enum';

@Entity('group_query')
@ObjectType()
export class GroupQuery extends CommonEntity {
    @Field(() => String)
    @Column({ type: 'varchar', name: 'name' })
    name: string;

    @Field(() => String)
    @Column({ name: 'email', type: 'varchar' })
    @IsEmail()
    @MinLength(5)
    @MaxLength(255)
    email: string;

    @Field(() => String, { nullable: true })
    @Column({ name: 'contact_number', type: 'varchar', nullable: true })
    @IsOptional()
    @IsMobilePhone()
    contactNumber?: string;

    @Field(() => Number)
    @Column({ type: 'bigint', name: 'starting_date' })
    startingDate: number;

    @Field(() => Number)
    @Column({ type: 'bigint', name: 'ending_date' })
    endingDate: number;

    @Field(() => [String], { nullable: true })
    @Column('text', { array: true, nullable: true })
    airline?: string[];

    @Field(() => String)
    @Column({ type: 'varchar', name: 'country' })
    country: string;

    @Field(() => [String])
    @Column('text', { array: true, name: 'city' })
    city: string[];
    @Field(() => Number)
    @Column({ type: 'float', name: 'number_of_passenger' })
    numberOfPassengers: number;
    @Field(() => String, { nullable: true })
    @Column({ name: 'special_request', type: 'varchar', nullable: true })
    @IsOptional()
    @IsString()
    @MaxLength(100)
    specialRequest?: string;

    @Field(() => UserRole)
    @Column({ name: 'created_by_role' })
    createdByRole: UserRole;

    @Field(() => String)
    @Column({ type: 'char', name: 'created_by', length: 32 })
    createdBy: string;
}
