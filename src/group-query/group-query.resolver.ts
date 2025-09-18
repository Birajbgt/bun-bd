import { Args, Context, Mutation, Resolver } from '@nestjs/graphql';
import { Logger, UseGuards } from '@nestjs/common';
import { GroupQueryInput, GroupQueryListOutput, GroupQueryOutput } from '@/group-query/group-query.schema';
import { GroupQueryService } from '@/group-query/group-query.service';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';

@Resolver()
export class GroupQueryResolver {
    private readonly logger = new Logger(GroupQueryResolver.name);

    constructor(private readonly service: GroupQueryService) {}

    @Mutation(() => GroupQueryOutput)
    @UseGuards(JwtAuthGuard)
    createGroupQuery(@Args('input') input: GroupQueryInput, @Context() context: { req: any }): GroupQueryOutput {
        const { req } = context;
        const userId = req.user.id;
        const role = req.user.role;
        const user = { id: userId, role: role };
        return this.service.createGroupQuery(input, user);
    }

    @Mutation(() => GroupQueryOutput, { nullable: true })
    @UseGuards(JwtAuthGuard)
    getQuery(@Args('input') input: string): Promise<GroupQueryOutput | null> {
        return this.service.getGroupQuery(input);
    }

    @Mutation(() => GroupQueryListOutput)
    @UseGuards(JwtAuthGuard)
    getAllGroupsQuery(@Context() context: { req: any }): Promise<GroupQueryListOutput> {
        const { req } = context;
        return this.service.getAllGroupsQuery(req.user);
    }
}
