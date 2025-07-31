import { Module } from '@nestjs/common';
import { PnrResolver } from '@/pnr/pnr.resolver';
import { PnrService } from '@/pnr/pnr.service';
import { AdapterModule } from '@/adapters/adapter.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PnrEntity } from '@/pnr/pnr.entity';
import { PnrRepository } from '@/pnr/pnr.repository';

@Module({
    imports: [AdapterModule, TypeOrmModule.forFeature([PnrEntity])],
    providers: [PnrResolver, PnrService, PnrRepository],
})
export class PnrModule {}
