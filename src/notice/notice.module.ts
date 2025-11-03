import { Module } from '@nestjs/common';
import { CommonModule } from '@/common/common.module';
import { NoticeResolver } from '@/notice/notice.resolver';
import { NoticeService } from '@/notice/notice.service';
import { NoticeRepository } from '@/notice/notice.repository';
import { NotificationModule } from '@/notification/notification.module';

@Module({
    imports: [CommonModule, NotificationModule],
    exports: [],
    providers: [NoticeResolver, NoticeService, NoticeRepository]
})
export class NoticeModule {}