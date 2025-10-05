import { Resolver, Mutation, Args, Query } from '@nestjs/graphql';
import { Logger } from '@nestjs/common';
import { TermsPrivacyService } from '@/terms-privacy/terms-privacy.service';
import {
    CreateTermAndPrivacyRequest,
    CreateTermAndPrivacyResponse,
    getTermPrivacyRequest,
} from '@/terms-privacy/term-privacy.schema';

@Resolver()
export class TermsPrivacyResolver {
    private readonly logger = new Logger(TermsPrivacyResolver.name);
    constructor(private readonly service: TermsPrivacyService) {}

    @Mutation(() => CreateTermAndPrivacyResponse)
    async createTermAndPrivacy(
        @Args('input') input: CreateTermAndPrivacyRequest
    ): Promise<CreateTermAndPrivacyResponse> {
        const res = await this.service.createTermsPrivacy(input);
        return {
            success: true,
            message: 'created successfully',
            assign: res.assign,
            text: res.text,
        };
    }
    @Query(() => CreateTermAndPrivacyResponse)
    async getTermsPrivacy(@Args('input') input: getTermPrivacyRequest): Promise<CreateTermAndPrivacyResponse> {
        const res = await this.service.getTermsPrivacy(input);
        return {
            success: true,
            message: 'fetch TermsPrivacy Successfully',
            assign: res.assign,
            text: res.text,
        };
    }
}
