import { Field, InputType, ObjectType } from '@nestjs/graphql';
import { IsEnum, IsNotEmpty, IsString, IsUUID } from 'class-validator';
import { CommonResponse, PaginationResponse } from '@/common/schemas/common.schema';
import { NotificationEntity } from '@/notification/notification.entity';
import { UserRole } from '@/common/enum/user.enum';

@ObjectType()
export class NotificationDto extends NotificationEntity {}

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
    @IsUUID()
    userId: string;

    @Field(() => UserRole)
    @IsNotEmpty()
    @IsEnum(UserRole)
    userType: UserRole;
}

@ObjectType()
export class NotificationResponse extends CommonResponse {
    @Field(() => NotificationDto, { nullable: true })
    data?: NotificationDto;
}

@ObjectType()
export class PaginatedNotificationResponse extends PaginationResponse {
    @Field(() => [NotificationDto], { nullable: true })
    data?: NotificationDto[];
}
