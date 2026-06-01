import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import { SupplierEntity } from './supplier.entity';
import { SupplierService } from './supplier.service';
import { CreateSupplierInput, UpdateSupplierInput } from '@/supplier/supplier.schema';
import { UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { UserTokenPayload } from '@/common/utils/token.util';

@Resolver(() => SupplierEntity)
@UseGuards(AuthGuard)
export class SupplierResolver {
    constructor(private readonly supplierService: SupplierService) {}

    // GET SINGLE
    @Query(() => SupplierEntity)
    async supplier(): Promise<SupplierEntity> {
        return this.supplierService.getSupplier();
    }

    @Mutation(() => SupplierEntity)
    @UseGuards(AuthGuard)
    async createSupplier(
        @Args('input')
        input: CreateSupplierInput,
        @Context() context: { req: { user: UserTokenPayload } }
    ): Promise<SupplierEntity> {
        return this.supplierService.createSupplier(input);
    }

    @Mutation(() => SupplierEntity)
    @UseGuards(AuthGuard)
    async updateSupplier(
        @Args('input')
        input: UpdateSupplierInput,
        @Context() context: { req: { user: UserTokenPayload } }
    ): Promise<SupplierEntity> {
        return this.supplierService.updateSupplier(input);
    }
}
