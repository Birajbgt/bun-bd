import { Column, Entity } from 'typeorm';
import { Field, ObjectType } from '@nestjs/graphql';
import { MaxLength, MinLength } from 'class-validator';
import { CommonUserEntity } from '@/common/entities/common-user.entity';

@Entity('agencies')
@ObjectType()
export class AgencyEntity extends CommonUserEntity {
    @Field(() => String)
    @Column({ name: 'name', type: 'varchar', nullable: false })
    @MinLength(2)
    @MaxLength(50)
    name: string;

    @Field(() => String, { nullable: true })
    @Column({ name: 'license_number', type: 'varchar', nullable: false })
    @MinLength(2)
    @MaxLength(50)
    licenseNumber: string;

    @Field(() => String)
    @Column({ name: 'contact_person_name', type: 'varchar', nullable: false })
    @MinLength(2)
    @MaxLength(50)
    contactPersonName: string;

    @Field(() => String)
    @Column({ name: 'contact_person_number', type: 'varchar', nullable: false })
    @MinLength(10)
    @MaxLength(50)
    contactPersonNumber: string;

    @Field(() => String, { nullable: true })
    @Column({ name: 'logo_url', type: 'varchar', nullable: false, default: '' })
    logoUrl: string;

    @Field(() => Number, { nullable: true })
    @Column({ name: 'markup_balance', type: 'float', nullable: true, default: 0 })
    walletBalance?: number;

    @Field(() => Number, { nullable: true })
    @Column({ name: 'markup_value', type: 'float', nullable: true, default: 0 })
    markupValue?: number;

    @Field(() => Number, { nullable: true })
    @Column({ name: 'markup_limit', type: 'float', nullable: true })
    markupLimit?: number;
}
