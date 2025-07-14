import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdminEntity } from '@/admin/admin.entity';
import { AdminService } from '@/admin/admin.service';
import { AdminResolver } from '@/admin/admin.resolver';

@Module({
    imports: [TypeOrmModule.forFeature([AdminEntity])],
    providers: [AdminService, AdminResolver],
    exports: [AdminService],
})
export class AdminModule {}
