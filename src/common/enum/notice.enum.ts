import { registerEnumType } from '@nestjs/graphql';

export enum ENoticeTypes {
    UNKNOWN = "UNKNOWN",
    ALL = "ALL",
    ROLE = "ROLE",
    AGENTS_OF_AGENCY = "AGENTS_OF_AGENCY",
}

registerEnumType(ENoticeTypes, { name: 'ENoticeTypes' });
