import { Column, Entity } from 'typeorm';
import { Field, ObjectType } from '@nestjs/graphql';
import { MaxLength, MinLength } from 'class-validator';
import { CommonUserEntity } from '@/common/entities/common-user.entity';

@Entity('agencies')
@ObjectType()
export class Agency extends CommonUserEntity {
    @Field(() => String)
    @Column({ type: 'varchar', nullable: false })
    @MinLength(2)
    @MaxLength(50)
    name: string;

    @Field(() => String)
    @Column({ type: 'varchar', nullable: false })
    @MinLength(2)
    @MaxLength(50)
    licenseNumber: string;

    @Field(() => String)
    @Column({ type: 'varchar', nullable: false })
    @MinLength(2)
    @MaxLength(50)
    contactPersonName: string;

    @Field(() => String)
    @Column({ type: 'varchar', nullable: false })
    @MinLength(10)
    @MaxLength(50)
    contactPersonNumber: string;
}
