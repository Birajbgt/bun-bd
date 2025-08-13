import { ObjectType, Field, Float, InputType } from '@nestjs/graphql';
import { UserRole } from '@/common/enum/user.enum';
import { AssignedType, MarkupType } from '@/common/enum/pnr.enum';

@ObjectType()
@InputType()
export class CreateAdminMarkupInput {
    @Field(() => MarkupType)
    markupType: MarkupType;

    @Field(() => Float)
    markupValue: number;

    @Field(() => AssignedType)
    assignedTo: AssignedType;
}

// Agency Markup
@ObjectType()
export class AgencyMarkup {
    @Field(() => UserRole)
    markupAddedBy: UserRole;

    @Field(() => MarkupType)
    markupType: MarkupType;

    @Field(() => Float)
    markupValue: number;

    @Field()
    AgencyID: string;
}

// Markup Limit
@ObjectType()
export class MarkupLimit {
    @Field(() => UserRole)
    markupAddedBy: UserRole;

    @Field(() => MarkupType)
    markupType: MarkupType;

    @Field(() => Float)
    markupLimit: number;

    @Field()
    AgencyID: string;
}
