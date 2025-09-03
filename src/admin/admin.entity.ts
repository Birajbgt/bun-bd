import { Column, Entity } from 'typeorm';
import { Field, ObjectType } from '@nestjs/graphql';
import { IsEnum, MaxLength, MinLength } from 'class-validator';
import { CommonUserEntity } from '@/common/entities/common-user.entity';
import { AdminRole } from '@/common/enum/admin.enum';

@Entity('admins')
@ObjectType()
export class AdminEntity extends CommonUserEntity {
    @Field(() => String)
    @Column({ name: 'name', type: 'varchar', nullable: false })
    @MinLength(2)
    @MaxLength(50)
    name: string;

    @Field(() => AdminRole)
    @Column({ name: 'role', type: 'enum', enum: AdminRole, default: AdminRole.SUBADMIN })
    @IsEnum(AdminRole)
    role: AdminRole;

    // this is the markup value to be added by only the super admin for users
    @Field(() => Number, { nullable: true })
    @Column({ name: 'user_markup_value', type: 'float', nullable: true })
    userMarkupValue?: number;

    // this is the markup value to be added by only the super admin for agency
    @Field(() => Number, { nullable: true })
    @Column({ name: 'agency_markup_value', type: 'float', nullable: true })
    agencyMarkupValue?: number;
}
