import { Field, InputType, ObjectType } from '@nestjs/graphql';
import { TtlUserRole } from '@/common/enum/pnr.enum';
import { IsNotEmpty, ValidateIf } from 'class-validator';
import { CommonResponse } from '@/common/schemas/common.schema';

@InputType()
export class CreateTtlInput {
    @Field(() => TtlUserRole)
    @IsNotEmpty()
    assignedTo: TtlUserRole;

    @Field({ nullable: true })
    @ValidateIf((o) => o.assignedTo === TtlUserRole.AGENCY)
    @IsNotEmpty({ message: 'agencyId is required when assignedTo is AGENCY' })
    agencyId?: string;

    @Field()
    @IsNotEmpty()
    timeLimit: number;
}

@ObjectType()
export class CreatTtlInput {
    @Field(() => TtlUserRole)
    assignedTo: TtlUserRole;
    @Field({ nullable: true })
    agencyId?: string;
    @Field()
    timeLimit: number;
}

@ObjectType()
export class TtlOutput {
    @Field(() => TtlUserRole)
    assignedTo: TtlUserRole;

    @Field({ nullable: true })
    agencyId?: string;

    @Field()
    timeLimit: number;
}

@ObjectType()
export class TtlOutputResponse extends CommonResponse {
    @Field()
    @IsNotEmpty()
    data: TtlOutput;
}
