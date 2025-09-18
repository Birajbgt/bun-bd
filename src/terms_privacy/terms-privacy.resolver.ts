import { Resolver, Mutation, Args, Query } from '@nestjs/graphql';
import { Logger } from '@nestjs/common';
import { TermsPrivacyService } from '@/terms_privacy/terms-privacy.service';
import {
    CreateTermAndPrivacyRequest,
    CreateTermAndPrivacyResponse,
    getTermPrivacyRequest,
} from '@/terms_privacy/term-privacy.schema';
import GraphQLJSON from 'graphql-type-json';
import { CommonResponse } from '@/common/schemas/common.schema';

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
