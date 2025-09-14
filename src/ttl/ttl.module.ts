import { forwardRef, Module } from '@nestjs/common';
import { CommonModule } from '@/common/common.module';
import { TtlResolver } from '@/ttl/ttl.resolver';
import { TtlService } from '@/ttl/ttl.service';
import { TtlRepository } from '@/ttl/ttl.repository';
import { AgentRepository } from '@/agent/agent.repository';
import { TtlUtil } from '@/ttl/ttl.util';
import { PnrModule } from '@/pnr/pnr.module';

@Module({
    imports: [CommonModule, forwardRef(() => PnrModule)],
    providers: [TtlResolver, TtlService, TtlRepository, AgentRepository, TtlUtil],
    exports: [TtlService, TtlUtil],
})
export class TtlModule {}
