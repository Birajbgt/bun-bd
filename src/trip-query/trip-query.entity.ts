import { Column, Entity } from 'typeorm';
import { Field, ObjectType } from '@nestjs/graphql';
import { CommonEntity } from '@/common/entities/common.entity';
import {
    IsEmail,
    IsMobilePhone,
    IsOptional,
    IsPhoneNumber,
    IsString,
    Max,
    MaxLength,
    Min,
    MinLength,
} from 'class-validator';
import { UserRole } from '@/common/enum/user.enum';
import { TravelClass } from '@/common/enum/sabre.enum';

@Entity('trip_query')
@ObjectType()
export class TripQueryEntity extends CommonEntity {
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
    @Column({ type: 'float', name: 'adult_female', default: 0 })
    adultFemale: number;

    @Field(() => Number)
    @Column({ type: 'float', name: 'adult_male', default: 0 })
    adultMale: number;

    @Field(() => Number)
    @Column({ type: 'float', name: 'children', default: 0 })
    children: number;

    @Field(() => Number)
    @Column({ type: 'float', name: 'number_of_room', default: 0 })
    numberOfRooms: number;

    @Field(() => Boolean)
    @Column({ type: 'boolean', name: 'food_included', default: false })
    foodIncluded: boolean;

    @Field(() => Boolean)
    @Column({ type: 'boolean', name: 'guide_required', default: false })
    guideRequired: boolean;

    @Field(() => Boolean)
    @Column({ type: 'boolean', name: 'private_transport', default: false })
    privateTransport: boolean;

    @Field(() => Number)
    @Column({ type: 'float', name: 'accommodations', default: 0 })
    @Min(0)
    @Max(5)
    accommodations: number;

    @Field(() => TravelClass)
    @Column({ type: 'enum', enum: TravelClass, name: 'ticket_category' })
    ticketCategory: TravelClass;

    @Field(() => String, { nullable: true })
    @Column({ name: 'special_request', type: 'varchar', nullable: true })
    @IsOptional()
    @IsString()
    specialRequest?: string;

    @Field(() => UserRole)
    @Column({ name: 'created_by_role' })
    createdByRole: UserRole;

    @Field(() => String)
    @Column({ type: 'char', name: 'created_by', length: 32 })
    createdBy: string;

    @Field(() => Boolean)
    @Column({ type: 'boolean', name: 'is_active', default: false })
    isActive: boolean;
}
