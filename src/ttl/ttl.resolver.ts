import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import GraphQLJSON from 'graphql-type-json';
import { TtlService } from '@/ttl/ttl.service';
import { CreateTtlInput, TtlOutputResponse } from '@/ttl/ttl.schema';
import { TtlUserRole } from '@/common/enum/pnr.enum';
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';

@Resolver()
export class TtlResolver {
    constructor(private readonly ttlService: TtlService) {}

    @Mutation(() => TtlOutputResponse)
    @UseGuards(JwtAuthGuard)
    createTtl(@Args('input') input: CreateTtlInput): Promise<TtlOutputResponse> {
        return this.ttlService.create(input);
    }
    @Query(() => TtlOutputResponse)
    getTtl(
        @Args('assignedTo', { nullable: true }) assignedTo: TtlUserRole,
        @Args('agencyId', { nullable: true }) agencyId?: string,
        @Args('id', { nullable: true }) id?: string
    ): Promise<TtlOutputResponse> {
        return this.ttlService.getTtlByRoleAndAgency(assignedTo, agencyId, id);
    }

    @Mutation(() => Boolean)
    async deleteTtl(@Args('id') id: string): Promise<boolean> {
        const result = await this.ttlService.deleteTtlById(id);
        return result.success;
    }
}
