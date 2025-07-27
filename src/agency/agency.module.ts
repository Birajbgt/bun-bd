import { Module } from '@nestjs/common';
import { AgencyService } from '@/agency/agency.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Agency } from '@/agency/agency.entity';
import { AgencyRepository } from '@/agency/agency.repository';
import { CommonModule } from '@/common/common.module';
import { AgencyResolver } from '@/agency/agency.resolver';

@Module({
    imports: [TypeOrmModule.forFeature([Agency]), CommonModule],
    providers: [AgencyResolver, AgencyService, AgencyRepository],
    exports: [AgencyResolver, AgencyService],
})
export class AgencyModule {}
