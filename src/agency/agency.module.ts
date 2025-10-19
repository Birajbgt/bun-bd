import { Module } from '@nestjs/common';
import { AgencyService } from '@/agency/agency.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AgencyEntity } from '@/agency/agency.entity';
import { AgencyRepository } from '@/agency/agency.repository';
import { CommonModule } from '@/common/common.module';
import { AgencyResolver } from '@/agency/agency.resolver';
import { AdminModule } from '@/admin/admin.module';

@Module({
    imports: [TypeOrmModule.forFeature([AgencyEntity]), CommonModule, AdminModule],
    providers: [AgencyResolver, AgencyService, AgencyRepository],
    exports: [AgencyResolver, AgencyService, AgencyRepository],
})
export class AgencyModule {}
