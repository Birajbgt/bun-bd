import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import { HelpSupportService } from '@/help-support/help-support.service';
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import {
    CreateHelpSupport,
    HelpSupportOutput,
    PaginatedHelpSupportOutput,
    UpdateHelpSupportStatusInput,
} from '@/help-support/help-support.schema';
import { CommonResponse, PaginationRequest } from '@/common/schemas/common.schema';
import { UserRole } from '@/common/enum/user.enum';

@Resolver()
export class HelpSupportResolver {
    constructor(private readonly service: HelpSupportService) {}

    @Mutation(() => HelpSupportOutput)
    @UseGuards(JwtAuthGuard)
    createHelpSupport(
        @Args('input') input: CreateHelpSupport,
        @Context() context: { req: any }
    ): Promise<HelpSupportOutput> {
        const { req } = context;
        const userId = req.user.id;
        const role = req.user.role;
        const user = { id: userId, role: role };
        return this.service.createHelpAndSupport(input, user);
    }

    @Query(() => PaginatedHelpSupportOutput)
    @UseGuards(JwtAuthGuard)
    async getAllHelpSupports(@Args('pagination') pagination: PaginationRequest, @Context() context: { req: any }) {
        const { req } = context;
        const user = { id: req.user.id, role: req.user.role };
        return this.service.getAllHelpSupports(user, pagination.offset, pagination.limit);
    }

    @Query(() => HelpSupportOutput)
    @UseGuards(JwtAuthGuard)
    getHelpSupportById(
        @Args('id', { type: () => String }) id: string,
        @Context() context: { req: any }
    ): Promise<HelpSupportOutput> {
        const { req } = context;
        const user = { id: req.user.id, role: req.user.role };
        return this.service.getHelpSupportById(id, user);
    }

    @Mutation(() => CommonResponse)
    @UseGuards(JwtAuthGuard)
    async deleteHelpSupport(
        @Args('id', { type: () => String }) id: string,
        @Context() context: { req: any }
    ): Promise<CommonResponse> {
        const { req } = context;
        const user = { id: req.user.id, role: req.user.role };
        return this.service.deleteHelpSupport(id, user);
    }

    @Mutation(() => HelpSupportOutput)
    @UseGuards(JwtAuthGuard)
    async updateHelpSupportStatus(
        @Args('input') input: UpdateHelpSupportStatusInput,
        @Context() context: { req: any }
    ): Promise<HelpSupportOutput> {
        const { req } = context;
        const user = { id: req.user.id, role: req.user.role };

        if (user.role !== UserRole.ADMIN) {
            throw new Error('Only admins can update status');
        }

        return this.service.updateHelpSupportStatus(input.id, input.status, user);
    }
}
