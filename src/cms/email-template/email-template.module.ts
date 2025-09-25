import { Module } from '@nestjs/common';
import { CommonModule } from '@/common/common.module';
import { EmailTemplateResolver } from '@/cms/email-template/email-template.resolver';
import { EmailTemplateService } from '@/cms/email-template/email-template.service';
import { EmailTemplateRepository } from '@/cms/email-template/email-template.repository';

@Module({
    imports: [CommonModule],
    providers: [EmailTemplateResolver, EmailTemplateService, EmailTemplateRepository],
    exports: [EmailTemplateService, EmailTemplateRepository],
})
export class EmailTemplateModule {}
