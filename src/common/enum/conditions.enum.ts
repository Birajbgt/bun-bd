import { registerEnumType } from '@nestjs/graphql';

export enum ConditionsEnum {
    PRIVACY_POLICY = 'PrivacyPolicy',
    TERMSANDCONDITIONS = 'TermsAndConditions',
}

registerEnumType(ConditionsEnum, { name: 'ConditionsEnum' });
