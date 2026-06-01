import { Field, Float, InputType, PartialType } from '@nestjs/graphql';
import { IsOptional, Max, Min } from 'class-validator';

@InputType()
export class CreateSupplierInput {
    @Field({ nullable: true })
    @IsOptional()
    name?: string;

    @Field(() => Float, { defaultValue: 0 })
    @Min(0)
    @Max(100)
    supplierPercentage: number;
}

@InputType()
export class UpdateSupplierInput {
    @Field()
    id: string;

    @Field({ nullable: true })
    name?: string;

    @Field(() => Float, { nullable: true })
    @Min(0)
    @Max(100)
    supplierPercentage?: number;
}
