import { Module } from '@nestjs/common';
import { CommonModule } from '@/common/common.module';
import { EmailCategoryResolver } from '@/cms/email-category/email-category.resolver';
import { EmailCategoryRepository } from '@/cms/email-category/email-category.repository';
import { EmailCategoryService } from '@/cms/email-category/email-category.service';

@Module({
    imports: [CommonModule],
    providers: [EmailCategoryResolver, EmailCategoryRepository, EmailCategoryService],
    exports: [EmailCategoryRepository, EmailCategoryService],
})
export class EmailCategoryModule {}
