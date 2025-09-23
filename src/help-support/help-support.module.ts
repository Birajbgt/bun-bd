import { Module } from '@nestjs/common';
import { CommonModule } from '@/common/common.module';
import { HelpSupportResolver } from '@/help-support/help-support.resolver';
import { HelpSupportRepository } from '@/help-support/help-support.repository';
import { HelpSupportService } from '@/help-support/help-support.service';

@Module({
    imports: [CommonModule],
    providers: [HelpSupportResolver, HelpSupportService, HelpSupportRepository],
})
export class HelpSupportModule {}
