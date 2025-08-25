import { Field, InputType, ObjectType } from '@nestjs/graphql';
import { IsNotEmpty, IsNumber, IsOptional, IsString, Max, Min } from 'class-validator';
import { CommonResponse } from '@/common/schemas/common.schema';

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

    // @Field(() => String, { nullable: true })
    // @IsOptional()
    // @IsString()
    // discount?: string; // discount id
}

@ObjectType()
export class CreateCommissionResponse extends CommonResponse{
    @Field(() => String)
    id: string;
}