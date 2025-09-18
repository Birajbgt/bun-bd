import { Module } from '@nestjs/common';
import { CommonModule } from '@/common/common.module';
import { GroupQueryResolver } from '@/group-query/group-query.resolver';
import { GroupQueryService } from '@/group-query/group-query.service';
import { GroupQueryRepository } from '@/group-query/group-query.repository';

@Module({
    imports: [CommonModule],
    providers: [GroupQueryResolver, GroupQueryService, GroupQueryRepository],
    exports: [],
})
export class GroupQueryModule {}
