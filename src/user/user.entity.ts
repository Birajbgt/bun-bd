import { UserAccountType } from '@/common/enum/user.enum';
import { Field, ObjectType } from '@nestjs/graphql';
import { IsEnum, IsNumber, IsOptional, MaxLength, MinLength } from 'class-validator';
import { Column, Entity } from 'typeorm';
import { CommonUserEntity } from '@/common/entities/common-user.entity';

@Entity('users')
@ObjectType()
export class UserEntity extends CommonUserEntity {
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

    @Field(() => UserAccountType)
    @Column({ name: 'account_type', type: 'enum', enum: UserAccountType, default: UserAccountType.WEB })
    @IsEnum(UserAccountType)
    accountType: UserAccountType;

    @Field(() => String, { nullable: true })
    @Column({ name: 'travel_document', type: 'varchar', nullable: true })
    @IsOptional()
    travelDocument: string;

    @Field(() => Number, { nullable: true })
    @Column({ name: 'travel_document_expire_timestamp', type: 'bigint', nullable: true })
    @IsOptional()
    @IsNumber()
    travelDocumentExpireTimestamp?: number;
}
