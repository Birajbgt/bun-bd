import { Module } from '@nestjs/common';
import { CommonModule } from '@/common/common.module';
import { SettlementService } from '@/settlement/settlement.service';
import { SettlementRepository } from '@/settlement/settlement.repository';
import { SettlementResolver } from '@/settlement/settlement.resolver';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SupportChatMessageEntity } from '@/support/entities/support-chat-message.entity';
import { UserModule } from '@/user/user.module';
import { AdminModule } from '@/admin/admin.module';
import { AgentModule } from '@/agent/agent.module';
import { SettlementEntity } from '@/settlement/settlement.entity';
import { NotificationModule } from '@/notification/notification.module';

@Module({
    imports: [
        TypeOrmModule.forFeature([SettlementEntity, SupportChatMessageEntity]),
        UserModule,
        AdminModule,
        AgentModule,
        CommonModule,
        NotificationModule,
    ],
    providers: [SettlementResolver, SettlementService, SettlementRepository],
    exports: [SettlementRepository],
})
export class SettlementModule {}
