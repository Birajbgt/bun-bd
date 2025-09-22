import { Field, InputType, Int, ObjectType } from '@nestjs/graphql';
import { IsBoolean, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { CommonResponse, PaginationRequest } from '@/common/schemas/common.schema';
import { BlogEntity } from '@/blogs/blog.entity';
import { TripEntity } from '@/trip/trip.entity';

@InputType()
export class CreateBlog {
    @Field(() => String)
    @IsNotEmpty()
    @IsString()
    title: string;

    @Field(() => String)
    @IsNotEmpty()
    @IsString()
    description: string;

    @Field(() => String)
    @IsNotEmpty()
    @IsString()
    tag: string;

    @Field(() => String)
    @IsNotEmpty()
    @IsString()
    category: string;

    @Field(() => String)
    @IsString()
    @IsNotEmpty()
    thumbnailImage: string;

    @Field(() => String)
    @IsString()
    @IsNotEmpty()
    blog?: string;

    @Field(() => Boolean, { nullable: true })
    @IsOptional()
    @IsBoolean()
    publish?: boolean;
}

@ObjectType()
export class BlogOutput extends CommonResponse {
    @Field(() => BlogEntity, { nullable: true })
    blog?: BlogEntity | null;
}

@InputType()
export class GetBlogsInput extends PaginationRequest {
    @Field(() => Boolean, { nullable: true })
    @IsOptional()
    @IsBoolean()
    publish?: boolean;

}
@ObjectType()
export class BlogListOutput extends CommonResponse {
    @Field(() => [BlogEntity], { nullable: true })
    blogs: BlogEntity[] | null;

    @Field(() => Int)
    total: number;
}