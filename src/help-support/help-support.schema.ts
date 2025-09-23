import { InputType, Field, ObjectType } from '@nestjs/graphql';
import { IsNotEmpty, IsString, IsOptional, IsEnum } from 'class-validator';
import { StatusEnum } from '@/common/enum/help-support.enum';
import { CommonResponse } from '@/common/schemas/common.schema';
import { HelpSupportEntity } from '@/help-support/help-support.entity';

@InputType()
export class CreateHelpSupport {
    @Field(() => String)
    @IsString()
    title: string;

    @Field(() => String)
    @IsString()
    priority: string;

    @Field(() => String)
    @IsNotEmpty()
    @IsString()
    images: string;

    @Field(() => String, { nullable: true })
    @IsOptional()
    @IsString()
    specialRequest?: string;
}

@ObjectType()
export class HelpSupportOutput extends CommonResponse {
    @Field(() => HelpSupportEntity, { nullable: true })
    helpSupport?: HelpSupportEntity | null;
}

@ObjectType()
export class PaginatedHelpSupportOutput {
    @Field(() => [HelpSupportEntity])
    data: HelpSupportEntity[];

    @Field(() => Number)
    total: number;

    @Field(() => Number)
    page: number;

    @Field(() => Number)
    limit: number;
}


@InputType()
export class UpdateHelpSupportStatusInput {
    @Field(() => String)
    id: string;

    @Field(() => StatusEnum)
    status: StatusEnum;
}
