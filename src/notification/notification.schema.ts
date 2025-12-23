import { Field, InputType, ObjectType, Int } from '@nestjs/graphql';
import { IsArray, IsEnum, IsNotEmpty, IsString } from 'class-validator';
import { CommonResponse, PaginationResponse } from '@/common/schemas/common.schema';
import { UserRole } from '@/common/enum/user.enum';
import { NotificationEntity } from '@/notification/notification.entity';

@InputType()
export class CreateNotificationInput {
    @Field()
    @IsNotEmpty()
    @IsString()
    title: string;

    @Field()
    @IsNotEmpty()
    @IsString()
    body: string;

    @Field()
    @IsNotEmpty()
    userId: string;

    @Field(() => UserRole)
    @IsNotEmpty()
    @IsEnum(UserRole)
    userType: UserRole;
}

@InputType()
export class CreateNotificationForAdminInput {
    @Field()
    @IsNotEmpty()
    @IsString()
    title: string;

    @Field()
    @IsNotEmpty()
    @IsString()
    body: string;
}

@InputType()
export class BroadcastNotificationInput {
    @Field()
    @IsNotEmpty()
    @IsString()
    title: string;

    @Field()
    @IsNotEmpty()
    @IsString()
    body: string;

    @Field(() => [UserRole])
    @IsArray()
    @IsEnum(UserRole, { each: true })
    targetRoles: UserRole[];
}

@ObjectType()
export class NotificationResponse extends CommonResponse {
    @Field(() => NotificationEntity, { nullable: true })
    data?: NotificationEntity;
}

@ObjectType()
export class PaginatedNotificationResponse extends PaginationResponse {
    @Field(() => [NotificationEntity], { nullable: true })
    data?: NotificationEntity[];
}

@ObjectType()
export class UnreadCountResponse extends CommonResponse {
    @Field(() => Int)
    count: number;
}
