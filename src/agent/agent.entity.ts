import { Column, Entity } from 'typeorm';
import { Field, ObjectType } from '@nestjs/graphql';
import { IsNumber, IsOptional, MaxLength, MinLength } from 'class-validator';
import { CommonUserEntity } from '@/common/entities/common-user.entity';

@Entity('agents')
@ObjectType()
export class AgentEntity extends CommonUserEntity {
    @Field(() => String)
    @Column({ name: 'first_name', type: 'varchar', nullable: false })
    @MinLength(2)
    @MaxLength(50)
    firstName: string;

    @Field(() => String, { nullable: true })
    @Column({ name: 'middle_name', type: 'varchar', nullable: true })
    @IsOptional()
    @MinLength(2)
    @MaxLength(50)
    middleName?: string;

    @Field(() => String)
    @Column({ name: 'last_name', type: 'varchar', nullable: false })
    @MinLength(2)
    @MaxLength(50)
    lastName: string;
    @Field(() => String, { nullable: true })
    @Column({ name: 'agency_id', type: 'varchar', nullable: false })
    agencyId: string;

    @Field(() => String, { nullable: true })
    @Column({ name: 'document_number', type: 'varchar', nullable: true })
    @IsOptional()
    DocumentNumber: string;

    @Field(() => Number, { nullable: true })
    @Column({ name: 'document_date', type: 'bigint', nullable: true })
    @IsOptional()
    @IsNumber()
    DocumentDate?: number;
}
