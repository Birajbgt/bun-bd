import { Column, Entity } from 'typeorm';
import { Field, ObjectType } from '@nestjs/graphql';
import { CommonEntity } from '@/common/entities/common.entity';
import { IsString } from 'class-validator';
import { StatusEnum } from '@/common/enum/help-support.enum';
import { UserRole } from '@/common/enum/user.enum';

@Entity('help_support')
@ObjectType()
export class HelpSupportEntity extends CommonEntity {
    @Field(() => String)
    @Column({ type: 'varchar', name: 'title' })
    title: string;

    @Field(() => String)
    @Column({ name: 'priority', type: 'varchar' })
    priority: string;

    @Column({ name: 'images' })
    @Field(() => String)
    images: string;

    @Column({ name: 'status', type: 'enum', enum: StatusEnum, default: StatusEnum.PENDING })
    @Field(() => StatusEnum)
    status: StatusEnum;

    @Column({ name: 'special_request', type: 'text', nullable: true })
    @IsString()
    @Field(() => String)
    specialRequest?: string;

    @Field(() => UserRole)
    @Column({ name: 'created_by_role' })
    createdByRole: UserRole;

    @Field(() => String)
    @Column({ type: 'char', name: 'created_by', length: 32 })
    createdBy: string;
}
