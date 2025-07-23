import { Module } from '@nestjs/common';
import { RevalidateResolver } from '@/lowfaresearch/lfs.resolver';
import { LfsService } from '@/lowfaresearch/lfs.service';
import { AdapterModule } from '@/adapters/adapter.module';

@Module({
    imports: [AdapterModule],
    providers: [RevalidateResolver, LfsService],
})
export class RevalidateModule {}
