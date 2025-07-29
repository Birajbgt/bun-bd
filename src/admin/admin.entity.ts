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
}
