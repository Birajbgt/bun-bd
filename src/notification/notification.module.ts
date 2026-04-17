import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NotificationEntity } from '@/notification/notification.entity';
import { NotificationRepository } from '@/notification/notification.repository';
import { NotificationService } from '@/notification/notification.service';
import { NotificationResolver } from '@/notification/notification.resolver';
import { CommonModule } from '@/common/common.module';
import { PubSub } from 'graphql-subscriptions';
import { UserModule } from '@/user/user.module';
import { AdminModule } from '@/admin/admin.module';
import { AgencyModule } from '@/agency/agency.module';
import { AgentModule } from '@/agent/agent.module';
import { PUB_SUB } from '@/notification/notification.constants';
import { TransactionModule } from '@/transaction/transaction.module';

@Module({
    imports: [
        TypeOrmModule.forFeature([NotificationEntity]),
        CommonModule,
        UserModule,
        AdminModule,
        AgencyModule,
        AgentModule,
        forwardRef(() => TransactionModule),
    ],
    providers: [
        NotificationRepository,
        {
            provide: PUB_SUB,
            useValue: new PubSub(),
        },
        NotificationService,
        NotificationResolver,
    ],
    exports: [NotificationService, NotificationRepository, PUB_SUB],
})
export class NotificationModule {}
