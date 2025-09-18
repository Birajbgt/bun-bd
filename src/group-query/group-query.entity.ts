import { Column, Entity, Index } from 'typeorm';
import { Field, ObjectType } from '@nestjs/graphql';
import { CommonEntity } from '@/common/entities/common.entity';
import { IsEmail, IsOptional, IsPhoneNumber, IsString, MaxLength, MinLength } from 'class-validator';
import { UserRole } from '@/common/enum/user.enum';

@Entity('group_query')
@ObjectType()
export class GroupQuery extends CommonEntity {
    @Field(() => String)
    @Column({ type: 'varchar', name: 'name' })
    name: string;
    @Field(() => String, { nullable: true })
    @Column({ name: 'email', type: 'varchar', nullable: false, unique: true })
    @IsEmail()
    @MinLength(5)
    @MaxLength(255)
    @Index()
    email: string;
    @Field(() => String, { nullable: true })
    @Column({ name: 'contact_number', type: 'varchar', nullable: true })
    @IsOptional()
    @IsPhoneNumber()
    contactNumber?: string;
    @Field(() => String, { nullable: true })
    @Column({ name: 'airline', type: 'varchar', nullable: true })
    @IsOptional()
    @IsString()
    @MaxLength(100)
    airline?: string;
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
