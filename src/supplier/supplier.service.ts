import { Injectable, NotFoundException } from '@nestjs/common';
import { SupplierRepository } from './supplier.repository';
import { SupplierEntity } from './supplier.entity';
import { CreateSupplierInput, UpdateSupplierInput } from '@/supplier/supplier.schema';

@Injectable()
export class SupplierService {
    constructor(private readonly supplierRepository: SupplierRepository) {}

    async createSupplier(input: CreateSupplierInput): Promise<SupplierEntity> {
        let supplier = await this.supplierRepository.findOne({
            order: { createdAt: 'ASC' },
        });

        if (!supplier) {
            supplier = this.supplierRepository.create({
                name: input.name,
                supplierPercentage: input.supplierPercentage,
            });
        } else {
            if (input.name !== undefined) {
                supplier.name = input.name;
            }

            supplier.supplierPercentage = input.supplierPercentage;
        }

        return this.supplierRepository.save(supplier);
    }

    async getSupplier(): Promise<SupplierEntity> {
        const supplier = await this.supplierRepository.findOne({
            order: { createdAt: 'ASC' },
        });

        if (!supplier) {
            throw new NotFoundException('Supplier not found');
        }

        return supplier;
    }

    async updateSupplier(input: UpdateSupplierInput): Promise<SupplierEntity> {
        const supplier = await this.supplierRepository.findOne({
            order: { createdAt: 'ASC' },
        });

        if (!supplier) {
            throw new NotFoundException('Supplier not found');
        }

        if (input.name !== undefined) {
            supplier.name = input.name;
        }

        if (input.supplierPercentage !== undefined) {
            supplier.supplierPercentage = input.supplierPercentage;
        }

        return this.supplierRepository.save(supplier);
    }
}
