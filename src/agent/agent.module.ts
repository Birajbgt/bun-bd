import { Module } from '@nestjs/common';
import { AgentService } from '@/agent/agent.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CommonModule } from '@/common/common.module';
import { AgentRepository } from '@/agent/agent.repository';
import { AgentResolver } from '@/agent/agent.resolver';
import { AgentEntity } from '@/agent/agent.entity';

@Module({
    imports: [TypeOrmModule.forFeature([AgentEntity]), CommonModule],
    providers: [AgentResolver, AgentService, AgentRepository],
    exports: [AgentResolver, AgentService, AgentRepository],
})
export class AgentModule {}
