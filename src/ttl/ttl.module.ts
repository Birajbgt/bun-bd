import { forwardRef, Module } from '@nestjs/common';
import { CommonModule } from '@/common/common.module';
import { PnrModule } from '@/pnr/pnr.module';
import { TtlResolver } from './ttl.resolver';
import { TtlService } from './ttl.service';
import { TtlRepository } from './ttl.repository';
import { AgentRepository } from '@/agent/agent.repository';
import { TtlUtil } from './ttl.util';

@Module({
    imports: [CommonModule, forwardRef(() => PnrModule)], // 👈 wrap here
    providers: [TtlResolver, TtlService, TtlRepository, AgentRepository, TtlUtil],
    exports: [TtlService, TtlUtil],
})
export class TtlModule {}
