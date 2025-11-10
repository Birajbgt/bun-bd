import { Field, InputType, ObjectType } from '@nestjs/graphql';
import { IsEnum, IsNotEmpty, IsString } from 'class-validator';
import { DomainEnum } from '@/common/enum/domain.enum';
import { CommonResponse } from '@/common/schemas/common.schema';
import { BannerEntity } from '@/banner/banner.entity';

@InputType()
export class CreateBanner {
    @Field(() => String)
    @IsString()
    @IsNotEmpty()
    bannerURL: string;

    @Field(() => DomainEnum)
    @IsEnum(DomainEnum)
    domain: DomainEnum;
}

@ObjectType()
export class BannerOutput extends CommonResponse {
    @Field(() => BannerEntity, { nullable: true })
    banner?: BannerEntity | null;
}
