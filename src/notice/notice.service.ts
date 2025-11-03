import { Injectable, Logger } from '@nestjs/common';
import { NoticeRepository } from '@/notice/notice.repository';
import { CreateHeliPackageRequest } from '@/heli/heli.schema';
import { CreateNoticeRequest } from '@/notice/notice.schema';

@Injectable()
export class NoticeService {
    private readonly logger: Logger = new Logger(NoticeService.name);
    constructor(private readonly repo: NoticeRepository) {}

    async createNotice(input: CreateNoticeRequest) {
        try {
            return await this.repo.createNotice(input);
        } catch (error) {
            this.logger.error(error);
            throw error;
        }
    }
}
