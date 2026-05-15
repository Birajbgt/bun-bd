import { InputType, Field, Int, PartialType, ObjectType } from '@nestjs/graphql';
import {
    IsEmail,
    MinLength,
    MaxLength,
    IsOptional,
    IsMobilePhone,
    IsString,
    IsNumber,
    IsNotEmpty,
    IsEnum,
    Min,
} from 'class-validator';
import { PackageType } from '@/common/enum/customize.enum';
import { CustomizeBookingEntity } from './customize-booking.entity';

// ─── Inputs ───────────────────────────────────────────────────────────────────

@InputType()
export class CreateCustomizeBookingInput {
    @Field(() => String)
    @IsNotEmpty()
    @IsString()
    name: string;

    @Field(() => String)
    @IsEmail()
    @MinLength(5)
    @MaxLength(255)
    email: string;

    @Field(() => String, { nullable: true })
    @IsOptional()
    @IsMobilePhone()
    phone?: string;

    @Field(() => PackageType, { nullable: true })
    @IsOptional()
    @IsEnum(PackageType)
    packageType?: PackageType;

    @Field(() => Int)
    @IsNumber()
    @Min(1)
    numberOfPerson: number;

    @Field(() => String)
    @IsNotEmpty()
    @IsString()
    packageId: string;

    @Field(() => String, { nullable: true })
    @IsOptional()
    @IsString()
    message?: string;
}

@InputType()
export class UpdateCustomizeBookingInput extends PartialType(CreateCustomizeBookingInput) {
    @Field(() => String)
    @IsNotEmpty()
    @IsString()
    id: string;
}

@InputType()
export class PaginationInput {
    @Field(() => Int, { defaultValue: 0 })
    @IsOptional()
    @IsNumber()
    @Min(0)
    skip?: number = 0;

    @Field(() => Int, { defaultValue: 10 })
    @IsOptional()
    @IsNumber()
    @Min(1)
    take?: number = 10;
}

// ─── Response Types ───────────────────────────────────────────────────────────
@ObjectType()
export class CreateCustomizeBookingResponse {
    @Field(() => Boolean)
    success: boolean;

    @Field(() => String)
    message: string;

    @Field(() => String)
    id: string;
}



@ObjectType()
export class PaginatedCustomizeBookings {
    @Field(() => [CustomizeBookingEntity])
    items: CustomizeBookingEntity[];

    @Field(() => Int)
    total: number;

    @Field(() => Int)
    skip: number;

    @Field(() => Int)
    take: number;
}
