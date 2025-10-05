import { Module } from '@nestjs/common';
import { CommonModule } from '@/common/common.module';
import { TermsPrivacyResolver } from '@/term-privacy/terms-privacy.resolver';
import { TermsPrivacyService } from '@/term-privacy/terms-privacy.service';
import { TermsPrivacyRepository } from '@/term-privacy/terms-privacy.repository';

@Module({
    imports: [CommonModule],
    providers: [TermsPrivacyResolver, TermsPrivacyService, TermsPrivacyRepository],
})
export class TermsPrivacyModule {}
