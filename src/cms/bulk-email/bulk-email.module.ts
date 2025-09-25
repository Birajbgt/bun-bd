import { Module } from '@nestjs/common';
import { CommonModule } from '@/common/common.module';
import { BulkEmailResolver } from '@/cms/bulk-email/bulk-email.resolver';
import { BulkEmailRepository } from '@/cms/bulk-email/bulk-email.repository';
import { BulkEmailService } from '@/cms/bulk-email/bulk-email.service';

@Module({
    imports: [CommonModule],
    providers: [BulkEmailResolver, BulkEmailRepository, BulkEmailService],
    exports: [BulkEmailRepository, BulkEmailService],
})
export class BulkEmailModule {}
