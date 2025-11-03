import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { Notice } from '@/notice/notice.entity';
import { CreateNoticeRequest } from '@/notice/notice.schema';
import { ENoticeTypes } from '@/common/enum/notice.enum';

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
}