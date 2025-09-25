import { Injectable } from '@nestjs/common';
import { FaqRepository } from '@/faqs/faq.repository';
import { CreateFaqRequest } from './faq.schema';

@Injectable()
export class FaqService {
    constructor(private readonly repo: FaqRepository) {}
    async createFaq(input: CreateFaqRequest) {
        return this.repo.createFaq(input);
    }
    async getAllFaqs() {
        return this.repo.getAllFaqs();
    }
    async deleteFaq(id: string) {
        return this.repo.deleteFaq(id);
    }
}
