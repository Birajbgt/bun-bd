import { Field, InputType } from '@nestjs/graphql';
import { IsArray, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ENoticeTypes } from '@/common/enum/notice.enum';
import { UserRole } from '@/common/enum/user.enum';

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
