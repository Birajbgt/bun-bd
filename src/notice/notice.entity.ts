import { Field, ObjectType } from '@nestjs/graphql';
import { IsNotEmpty, IsString, IsOptional, IsArray, IsDateString, IsNumber } from 'class-validator';
import { CommonEntity } from '@/common/entities/common.entity';
import { Column, Entity } from 'typeorm';
import { AdminRole } from '@/common/enum/admin.enum';
import { ENoticeTypes } from '@/common/enum/notice.enum';
import { UserRole } from '@/common/enum/user.enum';

@Entity('notice')
@ObjectType()
export class Notice extends CommonEntity {
    @Field(() => String)
    @Column({ type: 'varchar', length: 255 })
    @IsNotEmpty()
    @IsString()
    title: string;

    @Field(() => String)
    @Column({ type: 'text' })
    @IsNotEmpty()
    @IsString()
    message: string;

    @Field(() => ENoticeTypes)
    @Column({  type: 'enum', enum: ENoticeTypes,name:'type'})
    @IsNotEmpty()
    @IsString()
    type?: ENoticeTypes;

    @Field(() => [UserRole], { nullable: true })
    @Column({ type: 'enum', enum: UserRole, array: true, nullable: true })
    @IsOptional()
    @IsArray()
    audience?: UserRole[];

    @Field(() => [String], { nullable: true })
    @Column({ type: 'varchar', array: true, nullable: true })
    @IsOptional()
    @IsArray()
    agencies?: string[];

    @Field(() => [String], { nullable: true })
    @Column({ type: 'varchar', array: true, nullable: true })
    @IsOptional()
    @IsArray()
    readBy?: string[];

}
