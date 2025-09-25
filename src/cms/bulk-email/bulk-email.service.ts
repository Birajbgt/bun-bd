import { Injectable } from '@nestjs/common';
import { BulkEmailRepository } from '@/cms/bulk-email/bulk-email.repository';
import { BulkEmailByRoleInput, BulkEmailInput, BulkEmailResponse } from '@/cms/bulk-email/bulk-email.schema';
import { EmailUtil } from '@/common/utils/email.util';
import { In } from 'typeorm';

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

    async sendEmailByRole(input: BulkEmailByRoleInput, email: string): Promise<BulkEmailResponse> {
        const body = input.body;
        const subject = input.subject;

        const receiverEmails = await this.repo.findEmailsByRole(input.receiverRole);

        if (!receiverEmails.length) {
            throw new Error(`NO  emails`);
        }

        for (const receiver of receiverEmails) {
            await this.emailUtil.sendEmail(receiver, 'custom', { body }, subject);
        }

        (input as any).receiverEmails = receiverEmails;

        const saveMail = await this.repo.createBulkEmail({ ...input, receiverEmails }, email);
        return {
            success: true,
            message: 'Mail sent successfully',
            mail: saveMail,
        };
    }
}
