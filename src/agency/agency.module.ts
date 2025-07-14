import { Module } from '@nestjs/common';
import { AgencyService } from '@/agency/agency.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AgencyEntity } from '@/agency/agency.entity';

@Module({
    imports: [TypeOrmModule.forFeature([AgencyEntity])],
    providers: [AgencyService],
    exports: [AgencyService],
})
export class AgencyModule {}
