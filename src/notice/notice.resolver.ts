import { Args, Context, Mutation, Resolver } from '@nestjs/graphql';
import { NoticeService } from '@/notice/notice.service';
import { CommonResponse } from '@/common/schemas/common.schema';
import { CreateNoticeRequest } from '@/notice/notice.schema';

@Resolver()
export class NoticeResolver {
    constructor(private readonly noticeService: NoticeService) {}

    @Mutation(() => CommonResponse)
    async createNotice(
        @Args('input') input: CreateNoticeRequest,
    ): Promise<CommonResponse> {
        await this.noticeService.createNotice(input);

        return {
            success: true,
            message: 'Notice sent successfully.',
        };
    }
}