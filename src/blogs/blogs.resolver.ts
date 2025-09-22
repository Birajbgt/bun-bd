import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import { BlogService } from '@/blogs/blog.service';
import { BlogListOutput, BlogOutput, CreateBlog, GetBlogsInput } from '@/blogs/blog.schema';
import { UnauthorizedException } from '@nestjs/common';
import { TokenUtil } from '@/common/utils/token.util';
import { UserRole } from '@/common/enum/user.enum';
import { BlogEntity } from '@/blogs/blog.entity';

@Resolver()
export class BlogsResolver {
    constructor(
        private readonly service: BlogService,
        private readonly tokenUtil: TokenUtil
    ) {}
    @Mutation(() => BlogOutput)
    createBlogs(@Args('input') input: CreateBlog, @Context() context: { req: any }) {
        return this.service.createBlogs(input);
    }

    @Query(() => BlogListOutput)
    async getAllBlogs(@Args('input') input: GetBlogsInput, @Context() context: { req: any }) {
        const authHeader = context.req.headers['authorization'] as string | undefined;
        let isAdmin = false;

        if (authHeader) {
            try {
                const token = authHeader.split(' ')[1];
                const decoded = this.tokenUtil.decodeToken(token);

                if (!decoded || !decoded.role) {
                    throw new UnauthorizedException('Invalid token');
                }
                isAdmin = decoded.role === UserRole.ADMIN;
            } catch (error) {
                throw new UnauthorizedException('Invalid or expired token');
            }
        }
        return await this.service.getAllBlogs(isAdmin, input.publish, input.limit, input.offset);
    }

    @Query(() => BlogOutput)
    async getBlogById(@Args('id') id: string, @Context() context: { req: any }) {
        const authHeader = context.req.headers['authorization'] as string | undefined;
        let isAdmin = false;

        if (authHeader) {
            try {
                const token = authHeader.split(' ')[1];
                const decoded = this.tokenUtil.decodeToken(token);

                if (!decoded || !decoded.role) {
                    throw new UnauthorizedException('Invalid token');
                }

                isAdmin = decoded.role === UserRole.ADMIN;
            } catch (error) {
                throw new UnauthorizedException('Invalid or expired token');
            }
        }

        return await this.service.getBlogById(id, isAdmin);
    }
}
