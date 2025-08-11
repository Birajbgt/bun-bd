import { Module } from '@nestjs/common';
import { CommonModule } from '@/common/common.module';
import { MarkupResolver } from '@/markup/markup.resolver';
import { MarkupRepository } from '@/markup/markup.repository';
import { MarkupService } from '@/markup/markup.service';

@Module({
    imports: [CommonModule],
    providers: [MarkupResolver, MarkupRepository, MarkupService],
})
export class MarkupModule {}
