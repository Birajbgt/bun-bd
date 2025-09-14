import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import GraphQLJSON from 'graphql-type-json';
import { TtlService } from '@/ttl/ttl.service';
import { CreateTtlInput } from '@/ttl/ttl.schema';
import { TtlUserRole } from '@/common/enum/pnr.enum';
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';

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

    @Query(() => GraphQLJSON)
    @UseGuards(JwtAuthGuard)
    async getTtlByUserToken(@Context() context: { req: any }) {
        const { req } = context;
        const result = await this.ttlService.getTtlByUserToken(req.user);
        return result;
    }

    @Query(() => GraphQLJSON)
    @UseGuards(JwtAuthGuard)
    async startTtlForUser(@Args('pnrId') pnrId: string, @Context() context: { req: any }) {
        const { req } = context;
        const res = await this.ttlService.aasignttl(req.user, pnrId);
        return res;
    }
}
