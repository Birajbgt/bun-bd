import { Injectable } from '@nestjs/common';
import { BulkEmailRepository } from '@/cms/bulk-email/bulk-email.repository';
import { BulkEmailInput, BulkEmailResponse } from '@/cms/bulk-email/bulk-email.schema';
import { EmailUtil } from '@/common/utils/email.util';

@Injectable()
export class BulkEmailService {
    constructor(
        private readonly repo: BulkEmailRepository,
        private readonly emailUtil: EmailUtil
    ) {}
    async createBulkEmail(input: BulkEmailInput, email: string): Promise<BulkEmailResponse> {
        const body = input.body;
        const subject = input.subject;

        for (const receiver of input.receiverEmails) {
            await this.emailUtil.sendEmail(receiver, 'custom', { body }, subject);
        }
        const saveMail = await this.repo.createBulkEmail(input, email);
        return { success: true, message: 'mail sent successfully', mail: saveMail };
    }
}
