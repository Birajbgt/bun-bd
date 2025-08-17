import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdminEntity } from '@/admin/admin.entity';
import { AdminService } from '@/admin/admin.service';
import { AdminResolver } from '@/admin/admin.resolver';
import { AdminRepository } from '@/admin/admin.repository';
import { CommonModule } from '@/common/common.module';

@Module({
    imports: [TypeOrmModule.forFeature([AdminEntity]), CommonModule],
    providers: [AdminResolver, AdminService, AdminRepository],
    exports: [AdminResolver, AdminService, AdminRepository],
})
export class AdminModule {}
