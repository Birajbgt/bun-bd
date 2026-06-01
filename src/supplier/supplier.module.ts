import { Module } from '@nestjs/common';
import { CommonModule } from '@/common/common.module';
import { SupplierService } from '@/supplier/supplier.service';
import { SupplierRepository } from '@/supplier/supplier.repository';
import { SupplierResolver } from '@/supplier/supplier.resolver';

@Module({
    imports: [CommonModule],
    providers: [SupplierResolver, SupplierService, SupplierRepository],
    exports: [SupplierService],
})
export class SupplierModule {}
