import { Field, InputType, ObjectType } from '@nestjs/graphql';
import { IsNotEmpty, IsNumber, IsOptional, IsString, Max, Min } from 'class-validator';
import { CommonResponse } from '@/common/schemas/common.schema';
import { Commission } from '@/commission/commission.entity';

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

    @Field(() => Number, { nullable: true })
    @IsOptional()
    @IsNumber()
    @Min(0)
    @Max(100)
    commissionPercentage?: number;

    @Field(() => Number, { nullable: true })
    @IsOptional()
    @IsNumber()
    ktmOriginPercentage?: number;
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
