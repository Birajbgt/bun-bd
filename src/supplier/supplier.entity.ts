import { Field, ObjectType } from '@nestjs/graphql';
import { Min, Max } from 'class-validator';
import { CommonEntity } from '@/common/entities/common.entity';
import { Column, Entity } from 'typeorm';

@Entity('supplier')
@ObjectType()
export class SupplierEntity extends CommonEntity {
    @Field(() => String)
    @Column({ type: 'varchar', default: 'Default Supplier' })
    name: string;

    @Field(() => Number)
    @Column({ type: 'float', default: 0 })
    @Min(0)
    @Max(100)
    supplierPercentage: number;
}
