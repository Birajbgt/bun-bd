import { Module } from '@nestjs/common';
import { CommonModule } from '@/common/common.module';
import { TermsPrivacyResolver } from '@/terms-privacy/terms-privacy.resolver';
import { TermsPrivacyService } from '@/terms-privacy/terms-privacy.service';
import { TermsPrivacyRepository } from '@/terms-privacy/terms-privacy.repository';

@Module({
    imports: [CommonModule],
    providers: [TermsPrivacyResolver, TermsPrivacyService, TermsPrivacyRepository],
})
export class TermsPrivacyModule {}
