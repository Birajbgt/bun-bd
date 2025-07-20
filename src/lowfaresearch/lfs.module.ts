import { Module } from '@nestjs/common';
import { RevalidateResolver } from '@/lowfaresearch/lfs.resolver';
import { LfsService } from '@/lowfaresearch/lfs.service';
import { CommonModule } from '@/common/common.module';

@Module({
    imports: [CommonModule],
    providers: [RevalidateResolver, LfsService],
})
export class RevalidateModule {}
