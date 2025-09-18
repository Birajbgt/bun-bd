import { Field, ObjectType } from '@nestjs/graphql';
import { Min, Max } from 'class-validator';
import { CommonEntity } from '@/common/entities/common.entity';
import { Column, Entity } from 'typeorm';

@Entity('discount')
@ObjectType()
export class Discount extends CommonEntity {
    @Field(() => String)
    @Column({ type: 'varchar', unique: true })
    airline: string;

    @Field(() => String)
    @Column({ type: 'varchar', unique: true })
    code: string;

    @Field(() => Number)
    @Column({ type: 'float', default: 0, name: 'discount_percentage' })
    @Min(0)
    @Max(100)
    discountPercentage: number;
}
