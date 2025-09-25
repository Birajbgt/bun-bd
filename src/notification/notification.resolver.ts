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
@UseGuards(JwtAuthGuard)
export class NotificationResolver {
    constructor(
        private readonly notificationService: NotificationService,
        @Inject(PUB_SUB) private readonly pubSub: PubSubEngine
    ) {}

    @Mutation(() => CommonResponse)
    async sendTestPing(
        @Args('input') input: CreateNotificationInput,
        @Context() context: { req: { user: UserTokenPayload } }
    ): Promise<CommonResponse> {
        const user = context.req.user;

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
    async getMyNotifications(
        @Context() context: { req: { user: UserTokenPayload } },
        @Args('pagination') pagination: PaginationRequest
    ): Promise<PaginatedNotificationResponse> {
        const user = context.req.user;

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
        name: 'notificationAdded',
        filter: (payload, _variables, context) => {
            const user = (context.req?.user || context.user) as UserTokenPayload;

            if (!user) {
                return false;
            }

            if (!payload || !payload.notificationAdded) {
                return false;
            }

            const matches = payload.notificationAdded.userId === user.id;
            return matches;
        },
        resolve: (payload) => {
            if (!payload || !payload.notificationAdded) {
                throw new Error('Invalid notification payload');
            }

            return payload.notificationAdded;
        },
    })
    subscribeToNotification() {
        return this.pubSub.asyncIterableIterator(NOTIFICATION_ADDED);
    }
}
