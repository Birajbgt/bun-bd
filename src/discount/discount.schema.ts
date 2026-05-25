import { Field, InputType, ObjectType } from '@nestjs/graphql';
import { IsNotEmpty, IsNumber, IsOptional, IsString, Max, MaxLength, Min, MinLength } from 'class-validator';
import { CommonResponse } from '@/common/schemas/common.schema';
import { Discount } from '@/discount/discount.entity';
import { Transform, Type } from 'class-transformer';

@InputType()
export class CreateDiscountRequest {
    @Field(() => String)
    @IsNotEmpty()
    @IsString()
    airline: string;

    @Field(() => String)
    @IsNotEmpty()
    @IsString()
    code: string;

    @Field(() => Number)
    @IsOptional()
    @IsNumber()
    @Min(0)
    @Max(100)
    discountPercentage: number;

    @Field(() => String, { nullable: true })
    @IsOptional()
    @IsString()
    @Type(() => String)
    @Transform(({ value }: { value: string }) => value?.toUpperCase())
    @MinLength(3)
    @MaxLength(3)
    departure?: string;

    @Field(() => String, { nullable: true })
    @IsOptional()
    @IsString()
    @Type(() => String)
    @Transform(({ value }: { value: string }) => value?.toUpperCase())
    @MinLength(3)
    @MaxLength(3)
    arrival?: string;
}

@ObjectType()
export class CreateDiscountResponse extends CommonResponse {
    @Field(() => String)
    id: string;
}

@ObjectType()
export class GetDiscountByIdResponse extends CommonResponse {
    @Field(() => Discount, { nullable: true })
    discount?: Discount;
}

@ObjectType()
export class DiscountsUpdate {
    @Field(() => String)
    id: string;
    @Field(() => String)
    airline: string;

    @Field(() => String)
    code: string;

    @Field(() => Number)
    markupPercentage: number;

    @Field(() => String, { nullable: true })
    departure?: string;

    @Field(() => String, { nullable: true })
    arrival?: string;
}

@ObjectType()
export class GetAllDiscountsResponse extends CommonResponse {
    @Field(() => [DiscountsUpdate])
    discounts: DiscountsUpdate[];
    @Field(() => Number)
    total: number;
}
