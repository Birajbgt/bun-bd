import { Module } from '@nestjs/common';
import { AgentService } from '@/agent/agent.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AgentEntity } from '@/agent/agent.entity';

@Module({
    imports: [TypeOrmModule.forFeature([AgentEntity])],
    providers: [AgentService],
    exports: [AgentService],
})
export class AgentModule {}
