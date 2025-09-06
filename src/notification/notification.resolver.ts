import { Args, Mutation, Query, Resolver, Subscription, Context } from '@nestjs/graphql';
import { NotificationService } from '@/notification/notification.service';
import {
    CreateNotificationInput,
    NotificationResponse,
    PaginatedNotificationResponse,
    UnreadCountResponse,
} from '@/notification/notification.schema';
import { PubSubEngine } from 'graphql-subscriptions';
import { NOTIFICATION_ADDED, PUB_SUB } from '@/notification/notification.constants';
import { UseGuards, ExecutionContext, Inject, BadRequestException } from '@nestjs/common';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { NotificationEntity } from '@/notification/notification.entity';
import { PaginationRequest, CommonResponse } from '@/common/schemas/common.schema';
import { GqlExecutionContext } from '@nestjs/graphql';
import { UserTokenPayload } from '@/common/utils/token.util';

@Resolver(() => NotificationEntity)
export class NotificationResolver {
    constructor(
        private readonly notificationService: NotificationService,
        @Inject(PUB_SUB) private readonly pubSub: PubSubEngine
    ) {}

    @Mutation(() => CommonResponse)
    async sendTestPing(
        @Args('input') input: CreateNotificationInput,
        @Context() context: ExecutionContext
    ): Promise<CommonResponse> {
        const gqlContext = GqlExecutionContext.create(context);
        const user = gqlContext.getContext().req.user as UserTokenPayload;

        const testNotificationInput: CreateNotificationInput = {
            ...input,
            userId: user.id,
            userType: user.role,
        };

        await this.notificationService.sendTestPingNotification(testNotificationInput);

        return {
            success: true,
            message: 'Test ping notification sent successfully.',
        };
    }

    @Query(() => PaginatedNotificationResponse)
    @UseGuards(JwtAuthGuard)
    async getMyNotifications(
        @Context() context: ExecutionContext,
        @Args('pagination') pagination: PaginationRequest
    ): Promise<PaginatedNotificationResponse> {
        const gqlContext = GqlExecutionContext.create(context);
        const user = gqlContext.getContext().req.user as UserTokenPayload;
        const [data, total] = await this.notificationService.getMyNotifications(
            user.id,
            user.role,
            pagination.limit,
            pagination.offset
        );
        return {
            success: true,
            message: 'Notifications fetched successfully.',
            data,
            total,
        };
    }

    @Query(() => UnreadCountResponse)
    @UseGuards(JwtAuthGuard)
    async getUnreadCount(@Context() context: ExecutionContext): Promise<UnreadCountResponse> {
        const gqlContext = GqlExecutionContext.create(context);
        const user = gqlContext.getContext().req.user as UserTokenPayload;
        const count = await this.notificationService.getUnreadCount(user.id, user.role);
        return {
            success: true,
            message: 'Unread count fetched successfully.',
            count,
        };
    }

    @Mutation(() => NotificationResponse)
    @UseGuards(JwtAuthGuard)
    async readNotification(
        @Args('id') id: string,
        @Context() context: ExecutionContext
    ): Promise<NotificationResponse> {
        const gqlContext = GqlExecutionContext.create(context);
        const user = gqlContext.getContext().req.user as UserTokenPayload;
        const notification = await this.notificationService.readNotification(id, user.id, user.role);
        return {
            success: true,
            message: 'Notification marked as read.',
            data: notification,
        };
    }

    @Mutation(() => CommonResponse)
    @UseGuards(JwtAuthGuard)
    async markAllAsRead(@Context() context: ExecutionContext): Promise<CommonResponse> {
        const gqlContext = GqlExecutionContext.create(context);
        const user = gqlContext.getContext().req.user as UserTokenPayload;
        await this.notificationService.markAllAsRead(user.id, user.role);
        return {
            success: true,
            message: 'All notifications marked as read.',
        };
    }

    @Mutation(() => CommonResponse)
    @UseGuards(JwtAuthGuard)
    async deleteNotification(@Args('id') id: string, @Context() context: ExecutionContext): Promise<CommonResponse> {
        const gqlContext = GqlExecutionContext.create(context);
        const user = gqlContext.getContext().req.user as UserTokenPayload;
        const success = await this.notificationService.deleteNotification(id, user.id, user.role);
        if (!success) {
            throw new BadRequestException('Notification not found or you do not have permission to delete it.');
        }
        return {
            success: true,
            message: 'Notification deleted successfully.',
        };
    }

    @Mutation(() => CommonResponse)
    @UseGuards(JwtAuthGuard)
    async clearAllNotifications(@Context() context: ExecutionContext): Promise<CommonResponse> {
        const gqlContext = GqlExecutionContext.create(context);
        const user = gqlContext.getContext().req.user as UserTokenPayload;
        await this.notificationService.clearAllNotifications(user.id, user.role);
        return {
            success: true,
            message: 'All notifications cleared.',
        };
    }

    @Subscription(() => NotificationEntity, {
        filter: (payload, variables, context) => {
            const user = context.req.user as UserTokenPayload;
            if (!user) return false;
            return payload.notificationAdded.userId === user.id;
        },
        resolve: (payload) => payload.notificationAdded,
    })
    // @UseGuards(JwtAuthGuard)
    notificationAdded() {
        return this.pubSub.asyncIterableIterator(NOTIFICATION_ADDED);
    }
}
