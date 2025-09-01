import { Module } from '@nestjs/common';
import { CommonModule } from '@/common/common.module';
import { CommissionResolver } from '@/commission/commission.resolver';
import { CommissionService } from '@/commission/commission.service';
import { CommissionRepository } from '@/commission/commission.repository';

@Module({
    imports: [CommonModule],
    providers: [CommissionResolver, CommissionService, CommissionRepository],
    exports: [CommissionResolver, CommissionService, CommissionRepository],
})
export class CommissionModule {}
