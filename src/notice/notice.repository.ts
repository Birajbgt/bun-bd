import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { Notice } from '@/notice/notice.entity';
import { CreateNoticeRequest, markAsReadNoticeRequest } from '@/notice/notice.schema';
import { AdminEntity } from '@/admin/admin.entity';
import { AdminRole } from '@/common/enum/admin.enum';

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
    async findAllNoticeForAdmin(limit: number, offset: number, userDetails) {
        const repo = this.dataSource.getRepository(Notice);
        const adminRepo = this.dataSource.getRepository(AdminEntity);
        const admin = await adminRepo.findOne({
            select: ['id', 'role', 'createdAt'],
            where: { id: userDetails.id },
        });
        if (!admin) {
            throw new Error('Notice not found');
        }
        if (admin.role === AdminRole.SUBADMIN) {
        }
        const [data, total] = await repo.findAndCount({
            skip: offset,
            take: limit,
            order: { createdAt: 'DESC' },
        });
        return { data, total };
    }
}
