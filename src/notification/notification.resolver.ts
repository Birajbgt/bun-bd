import { Args, Mutation, Query, Resolver, Subscription, Context } from '@nestjs/graphql';
import { NotificationService } from '@/notification/notification.service';
import {
    CreateNotificationInput,
    NotificationResponse,
    PaginatedNotificationResponse,
    UnreadCountResponse,
} from '@/notification/notification.schema';
import { PubSubEngine } from 'graphql-subscriptions';
import { NOTIFICATION, PUB_SUB } from '@/notification/notification.constants';
import { UseGuards, ExecutionContext, Inject, BadRequestException, ForbiddenException } from '@nestjs/common';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { NotificationEntity } from '@/notification/notification.entity';
import { PaginationRequest, CommonResponse } from '@/common/schemas/common.schema';
import { GqlExecutionContext } from '@nestjs/graphql';
import { UserTokenPayload } from '@/common/utils/token.util';
import { PendingTransactionCountsResponse } from './dtos/notification-response.dto';
import { UserRole } from '@/common/enum/user.enum';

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
        await this.notificationService.sendTestPingNotification(input);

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
    async readNotification(@Args('id') id: string, @Context() context: any): Promise<NotificationResponse> {
        const user = context.req.user as UserTokenPayload;
        const notification = await this.notificationService.readNotification(id, user.id, user.role);
        return {
            success: true,
            message: 'Notification marked as read.',
            data: notification,
        };
    }

    @Mutation(() => CommonResponse)
    async markAllAsRead(@Context() context: any): Promise<CommonResponse> {
        const user = context.req.user as UserTokenPayload;
        await this.notificationService.markAllAsRead(user.id, user.role);
        return {
            success: true,
            message: 'All notifications marked as read.',
        };
    }

    @Mutation(() => CommonResponse)
    async deleteNotification(@Args('id') id: string, @Context() context: any): Promise<CommonResponse> {
        const user = context.req.user as UserTokenPayload;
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
    async clearAllNotifications(@Context() context: any): Promise<CommonResponse> {
        const user = context.req.user as UserTokenPayload;
        await this.notificationService.clearAllNotifications(user.id, user.role);
        return {
            success: true,
            message: 'All notifications cleared.',
        };
    }

    @Subscription(() => NotificationEntity, {
        name: 'notification',
        filter: (payload, _variables, context) => {
            const user = (context.req?.user || context.user) as UserTokenPayload;

            if (!user) {
                return false;
            }

            if (!payload || !payload.notification) {
                return false;
            }

            const matches = payload.notification.userId === user.id;
            return matches;
        },
        resolve: (payload) => {
            if (!payload || !payload.notification) {
                throw new Error('Invalid notification payload');
            }

            return payload.notification;
        },
    })
    notification() {
        return this.pubSub.asyncIterableIterator(NOTIFICATION);
    }

    @Query(() => PendingTransactionCountsResponse)
    async getPendingTransactionCounts(
        @Context() context: { req: { user: UserTokenPayload } }
    ): Promise<PendingTransactionCountsResponse> {
        const user = context.req.user;

        if (user.role !== UserRole.ADMIN) {
            throw new ForbiddenException('Only admins can access pending transaction counts.');
        }

        const counts = await this.notificationService.getPendingTransactionCounts();

        return {
            success: true,
            message: 'Pending transaction counts fetched successfully.',
            ...counts,
        };
    }
}
