import { Field, ObjectType } from '@nestjs/graphql';
import { CommonEntity } from '@/common/entities/common.entity';
import { Column, Entity } from 'typeorm';

@Entity('email_template')
@ObjectType()
export class EmailTemplateEntity extends CommonEntity {
    @Field(() => String)
    @Column({ type: 'varchar' })
    subject: string;

    @Field(() => String)
    @Column({ type: 'text' })
    body: string;

    @Field(() => String)
    @Column('char', { name: 'category_id', length: 32, nullable: true })
    categoryId?: string;
}
