import { Injectable, Logger } from '@nestjs/common';
import { NoticeRepository } from '@/notice/notice.repository';
import { CreateNoticeRequest, markAsReadNoticeRequest } from '@/notice/notice.schema';
import { UserRole } from '@/common/enum/user.enum';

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
    async markAsReadNotice(input: markAsReadNoticeRequest, userDetails) {
        try {
            return await this.repo.markAsReadNotice(input, userDetails);
        } catch (error) {
            this.logger.error(error);
            throw error;
        }
    }

    async getAllNotice(limit: number, offset: number, user) {
        try {
            if (user.role === UserRole.ADMIN) {
                const result = await this.repo.findAllNoticeForAdmin(limit, offset, user);
                return {
                    success: true,
                    message: 'Notice retrieved successfully',
                    items: result.data,
                    total: result.count,
                };
            }
            const result = await this.repo.getAllNotice(limit, offset, user);
            return {
                success: true,
                message: 'Notice retrieved successfully',
                items: result.data,
                total: result.count,
            };
        } catch (error) {
            return {
                success: false,
                message: error.message,
                items: null,
                total: 0,
            };
        }
    }
}
