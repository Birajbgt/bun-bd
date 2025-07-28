import { Module } from '@nestjs/common';
import { RevalidateResolver } from '@/lfs/lfs.resolver';
import { LfsService } from '@/lfs/lfs.service';
import { AdapterModule } from '@/adapters/adapter.module';

@Module({
    imports: [AdapterModule],
    providers: [RevalidateResolver, LfsService],
})
export class RevalidateModule {}
