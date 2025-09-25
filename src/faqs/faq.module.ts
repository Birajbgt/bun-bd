import { Module } from '@nestjs/common';
import { FaqResolver } from '@/faqs/faq.resolver';
import { FaqRepository } from '@/faqs/faq.repository';
import { FaqService } from '@/faqs/faq.service';
import { CommonModule } from '@/common/common.module';

@Module({
    imports: [CommonModule],
    providers: [FaqResolver, FaqRepository, FaqService],
})
export class FaqModule {}
