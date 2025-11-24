import { Field, ObjectType } from '@nestjs/graphql';
import { IsNotEmpty, IsString, IsOptional, IsArray, IsDateString, IsNumber, IsMobilePhone } from 'class-validator';
import { CommonEntity } from '@/common/entities/common.entity';
import { Column, Entity } from 'typeorm';
import { UserRole } from '@/common/enum/user.enum';

@Entity('trip__booking')
@ObjectType()
export class TripBooking extends CommonEntity {
    @Field(() => String)
    @Column({ type: 'varchar', length: 255, name: 'first_name' })
    @IsNotEmpty()
    @IsString()
    firstName: string;

    @Field(() => String, { nullable: true })
    @Column({ type: 'varchar', length: 255, name: 'middle_name', nullable: true })
    @IsOptional()
    @IsString()
    middleName: string;

    @Field(() => String)
    @Column({ type: 'varchar', length: 255, name: 'last_name' })
    @IsNotEmpty()
    @IsString()
    lastName: string;

    @Field(() => String, { nullable: true })
    @Column({ name: 'phone', type: 'varchar', nullable: true })
    @IsNotEmpty()
    @IsMobilePhone()
    phone?: string;

    @Field(() => String)
    @Column({ type: 'text' })
    @IsNotEmpty()
    @IsString()
    email: string;

    @Column()
    @Field(() => String)
    title: string;

    @Column({ name: 'meeting_point', nullable: true })
    @Field(() => String, { nullable: true })
    meetingPoint: string;

    @Field(() => String)
    @Column({ type: 'varchar', name: 'destination' })
    @IsOptional()
    @IsString()
    destination: string;

    @Field(() => String)
    @Column({ type: 'text' })
    @IsArray()
    @IsDateString({}, { each: true })
    date: string;

    @Field(() => String, { nullable: true })
    @Column('varchar', { name: 'currency', nullable: true })
    currency: string;

    @Field(() => Number, { nullable: true })
    @Column({ type: 'decimal', nullable: true })
    @IsNumber()
    price: number;

    @Field(() => Number)
    @Column({ type: 'int', name: 'number_of_person' })
    @IsNumber()
    numberOfPerson: number;

    @Field(() => UserRole)
    @Column({ name: 'booked_by_role' })
    bookedByRole: UserRole;

    @Field(() => String)
    @Column({ type: 'char', name: 'booked_by', length: 32 })
    bookedBy: string;

    @Field(() => String)
    @Column({ type: 'char', name: 'trip_id', default:1 })
    tripId: string;
}
