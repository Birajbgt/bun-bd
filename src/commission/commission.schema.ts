import { Field, InputType, ObjectType } from '@nestjs/graphql';
import { IsNotEmpty, IsNumber, IsOptional, IsString, Max, MaxLength, Min, MinLength } from 'class-validator';
import { CommonResponse } from '@/common/schemas/common.schema';
import { Commission } from '@/commission/commission.entity';
import { Transform, Type } from 'class-transformer';

@InputType()
export class CreateCommissionRequest {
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
    commissionPercentage: number;

    @Field(() => Number, { nullable: true })
    @IsOptional()
    @IsNumber()
    ktmOriginPercentage?: number;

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
export class CreateCommissionResponse extends CommonResponse {
    @Field(() => String)
    id: string;
}

@ObjectType()
export class GetCommissionByIdResponse extends CommonResponse {
    @Field(() => Commission, { nullable: true })
    commission?: Commission;
}

@ObjectType()
export class CommissionUpdate {
    @Field(() => String)
    id: string;
    @Field(() => String)
    airline: string;

    @Field(() => String)
    code: string;

    @Field(() => Number)
    commissionPercentage: number;

    @Field(() => Number, { nullable: true })
    ktmOriginPercentage?: number;

    @Field(() => String, { nullable: true })
    departure?: string;

    @Field(() => String, { nullable: true })
    arrival?: string;

    @Field(() => String, { nullable: true })
    discount?: string;
}
@InputType()
export class UpdateCommissionRequest {
    @Field(() => String, { nullable: false })
    @IsString()
    id: string;

    @Field(() => Number, { nullable: true })
    @IsOptional()
    @Min(0)
    @Max(100)
    commissionPercentage?: number;

    @Field(() => Number, { nullable: true })
    @IsOptional()
    @Min(0)
    @Max(100)
    ktmOriginPercentage?: number;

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
export class UpdateCommissionResponse extends CommonResponse {
    @Field(() => String, { nullable: true })
    id?: string;
}

@ObjectType()
export class GetAllCommissionsResponse extends CommonResponse {
    @Field(() => [CommissionUpdate])
    commissions: CommissionUpdate[];
    @Field(() => Number)
    total: number;
}
