import { Module } from '@nestjs/common';
import { CommonModule } from '@/common/common.module';
import { TtlResolver } from '@/ttl/ttl.resolver';
import { TtlService } from '@/ttl/ttl.service';
import { TtlRepository } from '@/ttl/ttl.repository';

@Module({
    imports: [CommonModule],
    providers: [TtlResolver, TtlService, TtlRepository],
    exports: [TtlService],
})
export class TtlModule {}
