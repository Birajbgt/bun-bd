import { Column } from 'typeorm';
import { Field, ObjectType } from '@nestjs/graphql';
import { CommonEntity } from '@/common/entities/common.entity';

@ObjectType()
export abstract class CommonEmailEntity extends CommonEntity {
    @Field(() => String)
    @Column({ type: 'varchar' })
    subject: string;

    @Field(() => String)
    @Column({ type: 'text' })
    body: string;
}
