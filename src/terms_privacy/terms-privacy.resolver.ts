import { Resolver, Mutation, Args } from '@nestjs/graphql';
import { Logger } from '@nestjs/common';
import { TermsPrivacyService } from '@/terms_privacy/terms-privacy.service';
import { CreateTermAndPrivacyRequest } from '@/terms_privacy/term-privacy.schema';
import GraphQLJSON from 'graphql-type-json';

@Resolver()
export class TermsPrivacyResolver {
    private readonly logger = new Logger(TermsPrivacyResolver.name);
    constructor(private readonly service: TermsPrivacyService) {}

    @Mutation(() => GraphQLJSON)
    async createTermAndPrivacy(@Args('input') input: CreateTermAndPrivacyRequest): Promise<any> {
        const termsPrivacy = await this.service.createTermsPrivacy(input);
        return {
            success: true,
            message: 'created successfully',
            id: termsPrivacy.id,
        };
    }
}
