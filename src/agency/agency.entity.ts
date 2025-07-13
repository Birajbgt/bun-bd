import { Column, Entity } from 'typeorm';
import { Field, ObjectType } from '@nestjs/graphql';
import { CommonEntity } from '@/common/entities/common.entity';
import { MaxLength, MinLength } from 'class-validator';

@Entity()
@ObjectType()
export class AdminEntity extends CommonEntity {
    @Field(() => String)
    @Column({ type: 'varchar', nullable: false })
    @MinLength(2)
    @MaxLength(50)
    name: string;

    @Field(() => String)
    @Column({ type: 'varchar', nullable: false })
    @MinLength(2)
    licenseNumber: string;

    @Field(() => String)
    @Column({ type: 'varchar', nullable: false })
    contactPersonName: string;

    @Field(() => String)
    @Column({ type: 'varchar', nullable: false })
    contactPersonNumber: string;
}
