import { Column, Entity } from 'typeorm';
import { Field, ObjectType } from '@nestjs/graphql';
import { MaxLength, MinLength } from 'class-validator';
import { CommonUserEntity } from '@/common/entities/common-user.entity';

@Entity()
@ObjectType()
export class AgentEntity extends CommonUserEntity {
    @Field(() => String)
    @Column({ type: 'varchar', nullable: false })
    @MinLength(2)
    @MaxLength(50)
    name: string;
}
