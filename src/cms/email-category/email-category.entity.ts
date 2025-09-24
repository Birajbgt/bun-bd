import { Field, ObjectType } from '@nestjs/graphql';
import { CommonEntity } from '@/common/entities/common.entity';
import { Column, Entity } from 'typeorm';
import { AdminRole } from '@/common/enum/admin.enum';

@Entity('email_category')
@ObjectType()
export class EmailCategoryEntity extends CommonEntity {
    @Field(() => String)
    @Column({ type: 'varchar' })
    name: string;

    @Field(() => String)
    @Column({ type: 'varchar' })
    description: string;

    @Field(() => AdminRole)
    @Column('enum', { enum: AdminRole, name: 'created_by_type' })
    createdByType: AdminRole;

    @Field(() => String)
    @Column('char', { name: 'created_by_id', length: 32, nullable: true })
    createdById?: string;
}
