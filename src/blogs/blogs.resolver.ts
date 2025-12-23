import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import { BlogService } from '@/blogs/blog.service';
import { BlogListOutput, BlogOutput, CreateBlog, GetBlogsInput, UpdateBlog } from '@/blogs/blog.schema';
import { UnauthorizedException, UseGuards } from '@nestjs/common';
import { TokenUtil } from '@/common/utils/token.util';
import { UserRole } from '@/common/enum/user.enum';
import { CommonResponse } from '@/common/schemas/common.schema';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { RequiredPermissions } from '@/permissions/permissions.decorator';
import { Permissions } from '@/permissions/permissions.constants';

@Resolver()
export class BlogsResolver {
    constructor(
        private readonly service: BlogService,
        private readonly tokenUtil: TokenUtil
    ) {}
    @Mutation(() => BlogOutput)
    @UseGuards(JwtAuthGuard)
    @RequiredPermissions(Permissions.BLOGS_CREATE)
    createBlogs(@Args('input') input: CreateBlog, @Context() context: { req: any }) {
        const { req } = context;
        const role = req.user.role;
        if (role !== UserRole.ADMIN) {
            throw new Error('Only admins can create blog');
        }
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
        return await this.service.getAllBlogs(isAdmin, input.publish, input.category, input.limit, input.offset);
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

    @Mutation(() => CommonResponse)
    @UseGuards(JwtAuthGuard)
    @RequiredPermissions(Permissions.BLOGS_DELETE)
    async deleteBlog(@Args('id') id: string, @Context() context: { req: any }) {
        const { req } = context;
        const role = req.user.role;
        if (role !== UserRole.ADMIN) {
            throw new Error('Only admins can create blog');
        }
        return await this.service.deleteBlog(id);
    }

    @Mutation(() => BlogOutput)
    @UseGuards(JwtAuthGuard)
    @RequiredPermissions(Permissions.BLOGS_UPDATE)
    updateBlogs(@Args('input') input: UpdateBlog, @Context() context: { req: any }) {
        const { req } = context;
        const role = req.user.role;
        if (role !== UserRole.ADMIN) {
            throw new Error('Only admins can create blog');
        }
        return this.service.updateBlogs(input);
    }
}
