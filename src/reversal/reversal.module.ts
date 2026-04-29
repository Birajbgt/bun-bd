import { Module } from '@nestjs/common';
import { CommonModule } from '@/common/common.module';
import { ReversalResolver } from './reversal.resolver';
import { ReversalService } from './reversal.service';
import { ReversalRepository } from './reversal.repository';

@Module({
    imports: [CommonModule],
    providers: [ReversalResolver, ReversalService, ReversalRepository],
})
export class ReversalModule {}
