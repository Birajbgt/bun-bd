import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { SupplierEntity } from './supplier.entity';
import { SupplierService } from './supplier.service';
import { CreateSupplierInput, UpdateSupplierInput } from '@/supplier/supplier.schema';

@Resolver(() => SupplierEntity)
export class SupplierResolver {
    constructor(private readonly supplierService: SupplierService) {}

    // GET SINGLE
    @Query(() => SupplierEntity)
    async supplier(): Promise<SupplierEntity> {
        return this.supplierService.getSupplier();
    }

    // CREATE ONCE
    @Mutation(() => SupplierEntity)
    async createSupplier(
        @Args('input')
        input: CreateSupplierInput
    ): Promise<SupplierEntity> {
        return this.supplierService.createSupplier(input);
    }

    // UPDATE SINGLE
    @Mutation(() => SupplierEntity)
    async updateSupplier(
        @Args('input')
        input: UpdateSupplierInput
    ): Promise<SupplierEntity> {
        return this.supplierService.updateSupplier(input);
    }
}
