import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { CreateTermAndPrivacyRequest } from './term-privacy.schema';
import { TermsPrivacy } from './terms-privacy.entity';

@Injectable()
export class TermsPrivacyRepository {
    constructor(private readonly dataSource: DataSource) {}

    async create(input: CreateTermAndPrivacyRequest) {
        const repo = this.dataSource.getRepository(TermsPrivacy);
        const termsPrivacy = repo.create({
            assign: input.assign,
            text: input.text,
        });
        return await repo.save(termsPrivacy);
    }
}
