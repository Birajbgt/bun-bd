import { Injectable } from '@nestjs/common';
import { TermsPrivacyRepository } from './terms-privacy.repository';
import { CreateTermAndPrivacyRequest, getTermPrivacyRequest } from './term-privacy.schema';

@Injectable()
export class TermsPrivacyService {
    constructor(private readonly repository: TermsPrivacyRepository) {}

    async createTermsPrivacy(input: CreateTermAndPrivacyRequest) {
        return this.repository.createOrUpdate(input);
    }

    async getTermsPrivacy(input: getTermPrivacyRequest) {
        return this.repository.getTermPrivacy(input);
    }
}
