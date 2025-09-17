import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { CreateTermAndPrivacyRequest } from './term-privacy.schema';
import { TermsPrivacy } from './terms-privacy.entity';

@Injectable()
export class TermsPrivacyRepository {
    constructor(private readonly dataSource: DataSource) {}

    async createOrUpdate(input: CreateTermAndPrivacyRequest) {
        const repo = this.dataSource.getRepository(TermsPrivacy);
        let termsPrivacy = await repo.findOne({ where: { assign: input.assign } });
        if (termsPrivacy) {
            termsPrivacy.text = input.text;
        } else {
            termsPrivacy = repo.create({
                assign: input.assign,
                text: input.text,
            });
        }
        return await repo.save(termsPrivacy);
    }
}
