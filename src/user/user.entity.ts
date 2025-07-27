import { UserAccountType } from '@/common/enum/user.enum';
import { Field, ObjectType } from '@nestjs/graphql';
import { IsEnum, IsOptional, MaxLength, MinLength } from 'class-validator';
import { Column, Entity } from 'typeorm';
import { CommonUserEntity } from '@/common/entities/common-user.entity';

@Entity('users')
@ObjectType()
export class User extends CommonUserEntity {
    @Field(() => String)
    @Column({ type: 'varchar', nullable: false })
    @MinLength(2)
    @MaxLength(50)
    firstName: string;

    @Field(() => String, { nullable: true })
    @Column({ type: 'varchar', nullable: true })
    @IsOptional()
    @MinLength(2)
    @MaxLength(50)
    middleName?: string;

    @Field(() => String)
    @Column({ type: 'varchar', nullable: false })
    @MinLength(2)
    @MaxLength(50)
    lastName: string;

    @Field(() => UserAccountType)
    @Column({ type: 'enum', enum: UserAccountType, default: UserAccountType.WEB })
    @IsEnum(UserAccountType)
    accountType: UserAccountType;
}
