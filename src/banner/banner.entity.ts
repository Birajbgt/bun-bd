import { Entity, Column } from 'typeorm';
import { ObjectType, Field } from '@nestjs/graphql';
import { CommonEntity } from '@/common/entities/common.entity';
import { IsEnum } from 'class-validator';
import { DomainEnum } from '@/common/enum/domain.enum';

@ObjectType()
@Entity('banner')
export class BannerEntity extends CommonEntity {
    @Field(() => String)
    @Column({ type: 'varchar', length: 1000, name: 'banner_url' })
    bannerURL: string;

    @Field(() => DomainEnum)
    @Column({ name: 'domain', type: 'enum', enum: DomainEnum })
    @IsEnum(DomainEnum)
    domain: DomainEnum;
}
