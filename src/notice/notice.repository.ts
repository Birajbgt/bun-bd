import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { Notice } from '@/notice/notice.entity';
import { CreateNoticeRequest, markAsReadNoticeRequest } from '@/notice/notice.schema';

@Injectable()
export class NoticeRepository {
    constructor(private readonly dataSource: DataSource) {}
    async createNotice(input: CreateNoticeRequest): Promise<Notice> {
        const repo = this.dataSource.getRepository(Notice);
        const notice = repo.create({
            title: input.title,
            message: input.message,
            audience: input.userRole,
            type: input.type,
            agencies: input.agencies,
        });

        await repo.save(notice);
        return notice;
    }
    async markAsReadNotice(input: markAsReadNoticeRequest, userDetails) {
        const repo = this.dataSource.getRepository(Notice);

        const notice = await repo.findOne({
            where: { id: input.id },
        });

        if (!notice) {
            throw new Error('Notice not found');
        }

        const readIdentifier = `${userDetails.role} ${userDetails.id}`;

        if (!notice.readBy) {
            notice.readBy = [];
        }

        if (notice.readBy.includes(readIdentifier)) {
            return {
                success: true,
                message: 'Already marked as read',
                notice,
            };
        }
        notice.readBy.push(readIdentifier);

        await repo.save(notice);

        return {
            success: true,
            message: 'Notice marked as read successfully',
            notice,
        };
    }
}
