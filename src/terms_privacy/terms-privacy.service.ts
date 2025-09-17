import { Injectable } from '@nestjs/common';
import { TermsPrivacyRepository } from './terms-privacy.repository';
import { CreateTermAndPrivacyRequest } from './term-privacy.schema';

@Injectable()
export class TermsPrivacyService {
    constructor(private readonly repository: TermsPrivacyRepository) {}

    async createTermsPrivacy(input: CreateTermAndPrivacyRequest) {
        return this.repository.createOrUpdate(input);
    }
}
