import { Column, Entity } from 'typeorm';
import { Field, ObjectType } from '@nestjs/graphql';
import { MaxLength, MinLength } from 'class-validator';
import { CommonUserEntity } from '@/common/entities/common-user.entity';

@Entity('agents')
@ObjectType()
export class AgentEntity extends CommonUserEntity {
    @Field(() => String)
    @Column({ name: 'name', type: 'varchar', nullable: true })
    @MinLength(2)
    @MaxLength(50)
    name: string;

    @Field(() => String)
    @Column({ name: 'agency_id', type: 'varchar', nullable: false })
    agencyId: string;
}
