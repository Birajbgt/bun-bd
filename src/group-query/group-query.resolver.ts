import { Args, Context, Int, Mutation, Query, Resolver } from '@nestjs/graphql';
import { Logger, UseGuards } from '@nestjs/common';
import { GroupQueryInput, GroupQueryListQueryOutput, GroupQueryOutput } from '@/group-query/group-query.schema';
import { GroupQueryService } from '@/group-query/group-query.service';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';

@Resolver()
export class GroupQueryResolver {
    private readonly logger = new Logger(GroupQueryResolver.name);

    constructor(private readonly service: GroupQueryService) {}

    @Mutation(() => GroupQueryOutput)
    @UseGuards(JwtAuthGuard)
    createGroupQuery(
        @Args('input') input: GroupQueryInput,
        @Context() context: { req: any }
    ): Promise<GroupQueryOutput> {
        const { req } = context;
        const userId = req.user.id;
        const role = req.user.role;
        const user = { id: userId, role: role };
        return this.service.createGroupQuery(input, user);
    }

    @Query(() => GroupQueryOutput, { nullable: true })
    @UseGuards(JwtAuthGuard)
    async getQuery(@Args('input') input: string): Promise<GroupQueryOutput | null> {
        const groupQuery = await this.service.getGroupQuery(input);
        if (!groupQuery) {
            return { success: false, message: 'GroupQuery not found', data: null };
        }
        return { success: true, message: 'GroupQuery fetched successfully', data: groupQuery };
    }

    @Query(() => GroupQueryListQueryOutput)
    @UseGuards(JwtAuthGuard)
    async getAllGroupsQuery(
        @Context() context: { req: any },
        @Args('limit', { type: () => Int, nullable: true }) limit = 10,
        @Args('offset', { type: () => Int, nullable: true }) offset = 0
    ): Promise<GroupQueryListQueryOutput> {
        const { req } = context;
        const groupQuery = await this.service.getAllGroupsQuery(req.user, limit, offset);
        if (!groupQuery) {
            return { success: false, message: 'GroupQuery not found', items: null };
        }
        return { success: true, message: 'GroupQuery fetched successfully', items: groupQuery };
    }
}
