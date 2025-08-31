import { Args, Mutation, Query, Resolver, Subscription, Context } from '@nestjs/graphql';
import { NotificationService } from '@/notification/notification.service';
import { NotificationResponse, PaginatedNotificationResponse } from '@/notification/notification.schema';
import { PubSubEngine } from 'graphql-subscriptions';
import { NOTIFICATION_ADDED } from '@/notification/notification.constants';
import { UseGuards, ExecutionContext, Inject } from '@nestjs/common';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { NotificationEntity } from '@/notification/notification.entity';
import { PaginationRequest } from '@/common/schemas/common.schema';
import { GqlExecutionContext } from '@nestjs/graphql';
import { UserTokenPayload } from '@/common/utils/token.util';
import { PUB_SUB } from '@/notification/notification.module';

@Resolver()
export class NotificationResolver {
    constructor(
        private readonly notificationService: NotificationService,
        @Inject(PUB_SUB) private readonly pubSub: PubSubEngine
    ) {}

    @Query(() => PaginatedNotificationResponse)
    @UseGuards(JwtAuthGuard)
    async getMyNotifications(
        @Context() context: ExecutionContext,
        @Args() pagination: PaginationRequest
    ): Promise<PaginatedNotificationResponse> {
        const gqlContext = GqlExecutionContext.create(context);
        const user = gqlContext.getContext().req.user as UserTokenPayload;
        const { data, total } = await this.notificationService.getMyNotifications(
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

    @Subscription(() => NotificationEntity, {
        filter: (payload, variables, context) => {
            const user = context.req.user as UserTokenPayload;
            if (!user) return false;
            return payload.notificationAdded.userId === user.id;
        },
        resolve: (payload) => payload.notificationAdded,
    })
    @UseGuards(JwtAuthGuard)
    notificationAdded() {
        return this.pubSub.asyncIterableIterator(NOTIFICATION_ADDED);
    }
}
