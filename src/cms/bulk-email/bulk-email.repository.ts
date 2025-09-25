import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { BulkEmailInput } from '@/cms/bulk-email/bulk-email.schema';
import { BulkEmailEntity } from '@/cms/bulk-email/bulk-email.entity';

@Injectable()
export class BulkEmailRepository {
    constructor(private readonly dataSource: DataSource) {}

    async createBulkEmail(input: BulkEmailInput, email: string): Promise<BulkEmailEntity> {
        const repo = this.dataSource.getRepository(BulkEmailEntity);

        const entity = repo.create({
            subject: input.subject,
            body: input.body,
            senderEmail: email,
            receiverEmails: input.receiverEmails,
        });

        return await repo.save(entity);
    }
}