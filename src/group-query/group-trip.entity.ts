import { Column, Entity } from 'typeorm';
import { Field, ObjectType } from '@nestjs/graphql';
import { CommonEntity } from '@/common/entities/common.entity';

@Entity('trip_destination')
@ObjectType()
export class GroupTripDestination extends CommonEntity {
    @Field(() => String)
    @Column({ type: 'varchar' })
    country: string;

    @Field(() => String)
    @Column({ type: 'varchar' })
    city: string;

    @Field(() => Number)
    @Column({ type: 'bigint', name: 'starting_date' })
    startingDate: number;

    @Field(() => Number)
    @Column({ type: 'bigint', name: 'ending_date' })
    endingDate: number;

    @Field(() => String)
    @Column({ type: 'char', name: 'group_id', length: 32 })
    groupId: string;
}
