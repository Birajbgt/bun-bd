import { Field, ObjectType } from '@nestjs/graphql';
import { Min, Max } from 'class-validator';
import { CommonEntity } from '@/common/entities/common.entity';
import { Column, Entity } from 'typeorm';

@Entity('commissions')
@ObjectType()
export class Commission extends CommonEntity {
    // @Field(() => String)
    // @Column({ type: 'varchar' })
    // airline: string;
    //
    // @Field(() => String)
    // @Column({ type: 'varchar' })
    // code: string;

    @Field(() => String)
    @Column({ type: 'varchar' })
    airline: string;

    @Field(() => String)
    @Column({ type: 'varchar' })
    code: string;

    @Field(() => Number)
    @Column({ type: 'float', default: 0 })
    @Min(0)
    @Max(100)
    commissionPercentage: number;

    @Field(() => Number, { nullable: true })
    @Column({ type: 'float', nullable: true })
    ktmOriginPercentage?: number;

    @Field(() => String, { nullable: true })
    @Column({ type: 'varchar', length: 3 })
    departure?: string;

    @Field(() => String, { nullable: true })
    @Column({ type: 'varchar', length: 3 })
    arrival?: string;

    @Field(() => String, { nullable: true })
    @Column({ type: 'varchar', nullable: true })
    discount?: string;
}
