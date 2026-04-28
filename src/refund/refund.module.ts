import { Module } from '@nestjs/common';
import { CommonModule } from '@/common/common.module';
import { RefundResolver } from './refund.resolver';
import { RefundService } from './refund.service';
import { RefundRepository } from './refund.repository';

@Module({
    imports: [CommonModule],
    providers: [RefundResolver, RefundService, RefundRepository],
})
export class RefundModule {}
