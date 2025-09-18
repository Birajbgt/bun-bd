import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { CreateFaqRequest } from '@/faqs/faq.schema';
import { Faq } from '@/faqs/faq.entity';

@Injectable()
export class FaqRepository {
    constructor(private readonly dataSource: DataSource) {}
    async createFaq(input: CreateFaqRequest) {
        const repo = this.dataSource.getRepository(Faq);
        const createdFaq = repo.create(input);
        return await repo.save(createdFaq);
    }
}
