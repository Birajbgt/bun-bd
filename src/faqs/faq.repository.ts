import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { CreateFaqRequest } from '@/faqs/faq.schema';
import { Faq } from '@/faqs/faq.entity';

@Injectable()
export class FaqRepository {
    private readonly repo: Repository<Faq>;
    constructor(private readonly dataSource: DataSource) {
        this.repo = this.dataSource.getRepository(Faq);
    }
    async createFaq(input: CreateFaqRequest) {
        const createdFaq = this.repo.create(input);
        return await this.repo.save(createdFaq);
    }

    async getAllFaqs() {
        return await this.repo.find();
    }
    async deleteFaq(id: string) {
        return await this.repo.delete({
            id,
        });
    }
}
