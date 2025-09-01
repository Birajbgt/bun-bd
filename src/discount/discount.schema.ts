import { Field, InputType, ObjectType } from '@nestjs/graphql';
import { IsNotEmpty, IsNumber, IsOptional, IsString, Max, Min } from 'class-validator';
import { CommonResponse } from '@/common/schemas/common.schema';
import { Discount } from '@/discount/discount.entity';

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

    @Field(() => Number, { nullable: true })
    @IsOptional()
    @IsNumber()
    @Min(0)
    @Max(100)
    discountPercentage?: number;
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
    discountPercentage: number;
    
}
@InputType()
export class UpdateDiscountRequest {
    @Field(() => String, { nullable: false })
    @IsString()
    id: string;

    @Field(() => Number, { nullable: true })
    @IsOptional()
    @Min(0)
    @Max(100)
    discountPercentage?: number;
}

@ObjectType()
export class UpdateDiscountResponse extends CommonResponse {
    @Field(() => String, { nullable: true })
    id?: string;
}

@ObjectType()
export class GetAllDiscountsResponse extends CommonResponse {
    @Field(() => [DiscountsUpdate])
    discounts: DiscountsUpdate[];
    @Field(() => Number)
    total: number;
}
