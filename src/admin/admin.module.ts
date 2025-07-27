import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Admin } from '@/admin/admin.entity';
import { AdminService } from '@/admin/admin.service';
import { AdminResolver } from '@/admin/admin.resolver';
import { AdminRepository } from '@/admin/admin.repository';
import { CommonModule } from '@/common/common.module';

@Module({
    imports: [TypeOrmModule.forFeature([Admin]), CommonModule],
    providers: [AdminResolver, AdminService, AdminRepository],
    exports: [AdminResolver, AdminService],
})
export class AdminModule {}
