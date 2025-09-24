import { Field, ObjectType } from '@nestjs/graphql';
import { Column, Entity } from 'typeorm';
import { CommonEmailEntity } from '@/common/entities/common-email.entity';

@Entity('email_template')
@ObjectType()
export class EmailTemplateEntity extends CommonEmailEntity {
    @Field(() => String)
    @Column('char', { name: 'category_id', length: 32, nullable: true })
    categoryId: string;
}
