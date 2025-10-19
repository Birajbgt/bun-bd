import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PubSub } from 'graphql-subscriptions';
import { SupportTicketEntity } from '@/support/entities/support-ticket.entity';
import { SupportChatMessageEntity } from '@/support/entities/support-chat-message.entity';
import { SupportRepository } from '@/support/support.repository';
import { SupportService } from '@/support/support.service';
import { SupportResolver, SupportChatMessageResolver } from '@/support/support.resolver';
import { PUB_SUB } from '@/support/support.constants';
import { UserModule } from '@/user/user.module';
import { AdminModule } from '@/admin/admin.module';
import { CommonModule } from '@/common/common.module';
import { AgentModule } from '@/agent/agent.module';
import { SettlementModule } from '@/settlement/settlement.module';

@Module({
    imports: [
        TypeOrmModule.forFeature([SupportTicketEntity, SupportChatMessageEntity]),
        UserModule,
        AdminModule,
        AgentModule,
        CommonModule,
        SettlementModule,
    ],
    providers: [
        SupportRepository,
        SupportService,
        SupportResolver,
        SupportChatMessageResolver,
        {
            provide: PUB_SUB,
            useValue: new PubSub(),
        },
    ],
    exports: [SupportService],
})
export class SupportModule {}
