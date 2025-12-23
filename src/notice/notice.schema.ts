import { Field, InputType, ObjectType } from '@nestjs/graphql';
import { IsArray, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ENoticeTypes } from '@/common/enum/notice.enum';
import { UserRole } from '@/common/enum/user.enum';
import { CommonEntity } from '@/common/entities/common.entity';
import { PaginationResponse } from '@/common/schemas/common.schema';
import { Contact } from '@/contact/contact.entity';
import { Notice } from '@/notice/notice.entity';

@InputType()
export class CreateNoticeRequest {
    @Field(() => String)
    @IsNotEmpty()
    @IsString()
    title: string;

    @Field(() => String)
    @IsNotEmpty()
    @IsString()
    message: string;

    @Field(() => ENoticeTypes)
    @IsNotEmpty()
    @IsString()
    type?: ENoticeTypes;

    @Field(() => [UserRole], { nullable: true })
    @IsOptional()
    @IsArray()
    userRole?: UserRole[];

    @Field(() => [String], { nullable: true })
    @IsOptional()
    @IsArray()
    agencies?: string[];
}

@InputType()
export class markAsReadNoticeRequest {
    @Field(() => String)
    @IsNotEmpty()
    @IsString()
    id: string;
}
@ObjectType()
export class NoticeResponse {
    @Field(() => String)
    id: string;

    @Field(() => String)
    title: string;

    @Field(() => String)
    message: string;

    @Field(() => ENoticeTypes, { nullable: true }) // <== add nullable: true
    type?: ENoticeTypes;

    @Field(() => [UserRole], { nullable: true })
    audience?: UserRole[];

    @Field(() => [String], { nullable: true })
    agencies?: string[];

    @Field(() => Boolean)
    readStatus: boolean;

    @Field(() => Number)
    createdAt: number;

    @Field(() => Number)
    updatedAt: number;
}

@ObjectType()
export class GetAllNoticeResponse extends PaginationResponse {
    @Field(() => [NoticeResponse])
    notice: NoticeResponse[];
}
