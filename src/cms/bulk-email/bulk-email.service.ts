import { Injectable } from '@nestjs/common';
import { BulkEmailRepository } from '@/cms/bulk-email/bulk-email.repository';
import { BulkEmailByRoleInput, BulkEmailInput, BulkEmailResponse } from '@/cms/bulk-email/bulk-email.schema';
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

        const promises = input.receiverEmails.map((receiver) => {
            return this.emailUtil.sendEmail(receiver, 'custom', { body }, subject);
        });

        await Promise.all(promises);
        const saveMail = await this.repo.createBulkEmail(input, email);
        return { success: true, message: 'mail sent successfully', mail: saveMail };
    }

    async sendEmailByRole(input: BulkEmailByRoleInput, email: string): Promise<BulkEmailResponse> {
        const body = input.body;
        const subject = input.subject;

        const receiverEmails = await this.repo.findEmailsByRole(input.receiverRole);
        if (!receiverEmails.length) {
            throw new Error(`NO  emails`);
        }

        const promises = receiverEmails.map((receiver) => {
            return this.emailUtil.sendEmail(receiver, 'custom', { body }, subject);
        });

        await Promise.all(promises);

        (input as any).receiverEmails = receiverEmails;

        const saveMail = await this.repo.createBulkEmail({ ...input, receiverEmails }, email);
        return {
            success: true,
            message: 'Mail sent successfully',
            mail: saveMail,
        };
    }
}
