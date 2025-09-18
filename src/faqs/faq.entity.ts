import { CommonEntity } from '@/common/entities/common.entity';
import { Field, ObjectType } from '@nestjs/graphql';
import { Column, Entity } from 'typeorm';

@Entity('faq')
@ObjectType()
export class Faq extends CommonEntity {
    @Field(() => String)
    @Column({ type: 'varchar', unique: true })
    question: string;

    @Field(() => String)
    @Column({ type: 'varchar', unique: true })
    answer: string;
}
