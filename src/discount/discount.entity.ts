import { Field, ObjectType } from '@nestjs/graphql';
import { Min, Max } from 'class-validator';
import { CommonEntity } from '@/common/entities/common.entity';
import { Column, Entity } from 'typeorm';
import { AssignedType } from '@/common/enum/pnr.enum';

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
    @Column({ type: 'float', default: 0, name: 'mark_up_percentage' })
    @Min(0)
    @Max(100)
    markupPercentage: number;

    @Field(() => String, { nullable: true })
    @Column({ type: 'varchar', length: 3, nullable: true })
    departure?: string;

    @Field(() => String, { nullable: true })
    @Column({ type: 'varchar', length: 3, nullable: true })
    arrival?: string;

    @Field(() => AssignedType, { nullable: true })
    @Column({ type: 'enum', enum: AssignedType, default: AssignedType.B2C })
    type?: AssignedType;
}
