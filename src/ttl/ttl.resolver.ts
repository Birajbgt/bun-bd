import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import GraphQLJSON from 'graphql-type-json';
import { TtlService } from '@/ttl/ttl.service';
import { CreateTtlInput } from '@/ttl/ttl.schema';
import { TtlUserRole } from '@/common/enum/pnr.enum';

@Resolver()
export class TtlResolver {
    constructor(private readonly ttlService: TtlService) {}

    @Mutation(() => GraphQLJSON)
    createTtl(@Args('input') input: CreateTtlInput): any {
        return this.ttlService.create(input);
    }
    @Query(() => GraphQLJSON)
    getTtl(
        @Args('assignedTo', { nullable: true }) assignedTo: TtlUserRole,
        @Args('agencyId', { nullable: true }) agencyId?: string,
        @Args('id', { nullable: true }) id?: string
    ) {
        return this.ttlService.getTtlByRoleAndAgency(assignedTo, agencyId, id);
    }

    @Mutation(() => Boolean)
    async deleteTtl(@Args('id') id: string): Promise<boolean> {
        const result = await this.ttlService.deleteTtlById(id);
        return result.success;
    }
}
