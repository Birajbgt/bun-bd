import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import { NoticeService } from '@/notice/notice.service';
import { CommonResponse, PaginationRequest } from '@/common/schemas/common.schema';
import { CreateNoticeRequest, GetAllNoticeResponse, markAsReadNoticeRequest } from '@/notice/notice.schema';
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';

@Resolver()
export class NoticeResolver {
    constructor(private readonly noticeService: NoticeService) {}

    @Mutation(() => CommonResponse)
    async createNotice(@Args('input') input: CreateNoticeRequest): Promise<CommonResponse> {
        await this.noticeService.createNotice(input);

        return {
            success: true,
            message: 'Notice sent successfully.',
        };
    }

    @Mutation(() => CommonResponse)
    @UseGuards(JwtAuthGuard)
    async markAsReadNotice(
        @Args('input') input: markAsReadNoticeRequest,
        @Context() context: { req: any }
    ): Promise<CommonResponse> {
        const { req } = context;
        const role = req.user.role;
        const id = req.user.id;
        const userDetails = {
            role,
            id,
        };

        await this.noticeService.markAsReadNotice(input, userDetails);

        return {
            success: true,
            message: 'Notice marked successfully.',
        };
    }

    @Query(() => GetAllNoticeResponse)
    @UseGuards(JwtAuthGuard)
    async getAllNotice(
        @Args('pagination') pagination: PaginationRequest,
        @Context() context: { req: any }
    ): Promise<GetAllNoticeResponse> {
        const { req } = context;
        const user = req.user;
        return await this.noticeService.getAllNotice(pagination.limit, pagination.offset, user);
    }
}
