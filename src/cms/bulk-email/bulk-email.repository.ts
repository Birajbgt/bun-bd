import { Injectable } from '@nestjs/common';
import { DataSource, In } from 'typeorm';
import { BulkEmailInput } from '@/cms/bulk-email/bulk-email.schema';
import { BulkEmailEntity } from '@/cms/bulk-email/bulk-email.entity';
import { UserRole } from '@/common/enum/user.enum';
import { UserEntity } from '@/user/user.entity';
import { AgentEntity } from '@/agent/agent.entity';
import { AdminEntity } from '@/admin/admin.entity';
import { AgencyEntity } from '@/agency/agency.entity';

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
    async findEmailsByRole(roles: UserRole[]): Promise<string[]> {
        let emails: string[] = [];
        for (const role of roles) {
            let roleEmails: string[] = [];
            switch (role) {
                case UserRole.ADMIN:
                    roleEmails = await this.dataSource
                        .getRepository(AdminEntity)
                        .find({ select: ['email'] })
                        .then((users) => users.map((u) => u.email));
                    break;

                case UserRole.AGENT:
                    roleEmails = await this.dataSource
                        .getRepository(AgentEntity)
                        .find({ select: ['email'] })
                        .then((users) => users.map((u) => u.email));
                    break;

                case UserRole.USER:
                    roleEmails = await this.dataSource
                        .getRepository(UserEntity)
                        .find({ select: ['email'] })
                        .then((users) => users.map((u) => u.email));
                    break;
                case UserRole.AGENCY:
                    roleEmails = await this.dataSource
                        .getRepository(AgencyEntity)
                        .find({ select: ['email'] })
                        .then((users) => users.map((u) => u.email));
                    break;
            }

            emails = emails.concat(roleEmails);
        }
        return Array.from(new Set(emails));
    }
}
