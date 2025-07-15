import { Module } from '@nestjs/common';
import { AgentService } from '@/agent/agent.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AgentEntity } from '@/agent/agent.entity';
import { CommonModule } from '@/common/common.module';
import { AgentRepository } from '@/agent/agent.repository';
import { AgentResolver } from '@/agent/agent.resolver';

@Module({
    imports: [TypeOrmModule.forFeature([AgentEntity]), CommonModule],
    providers: [AgentResolver, AgentService, AgentRepository],
    exports: [AgentResolver, AgentService],
})
export class AgentModule {}
