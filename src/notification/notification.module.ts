import { Module, Global } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NotificationEntity } from '@/notification/notification.entity';
import { NotificationRepository } from '@/notification/notification.repository';
import { NotificationService } from '@/notification/notification.service';
import { NotificationResolver } from '@/notification/notification.resolver';
import { CommonModule } from '@/common/common.module';
import { PubSub } from 'graphql-subscriptions';

export const PUB_SUB = 'PUB_SUB';

@Global()
@Module({
    imports: [TypeOrmModule.forFeature([NotificationEntity]), CommonModule],
    providers: [
        NotificationResolver,
        NotificationService,
        NotificationRepository,
        {
            provide: PUB_SUB,
            useValue: new PubSub(),
        },
    ],
    exports: [NotificationService, NotificationRepository, PUB_SUB],
})
export class NotificationModule {}
