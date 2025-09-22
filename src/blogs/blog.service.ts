import { Injectable, NotFoundException } from '@nestjs/common';
import { BlogsRepository } from '@/blogs/blogs.repository';
import { CreateBlog } from '@/blogs/blog.schema';
import { UserRole } from '@/common/enum/user.enum';
import { BlogEntity } from '@/blogs/blog.entity';

@Injectable()
export class BlogService {
    private logger: Logger;
    constructor(private readonly repo: BlogsRepository) {}
    async createBlogs(input: CreateBlog) {
        try {
            const res = await this.repo.createBlogs(input);
            return {
                success: true,
                message: 'Blog created successfully',
                blog: res,
            };
        } catch (error) {
            throw error;
        }
    }

    async getAllBlogs(isAdmin: boolean, publish?: boolean, limit?: number, offset?: number) {
        try {
            console.log('isAdmin', isAdmin);
            const { data, total } = await this.repo.findAllBlogs(isAdmin, publish, limit, offset);

            return {
                success: true,
                message: 'Blogs fetched successfully',
                total,
                blogs: data,
            };
        } catch (error) {
            throw error;
        }
    }

    async getBlogById(id: string, isAdmin: boolean) {
        const blog = await this.repo.findOneById(id, isAdmin);

        if (!blog) {
            throw new NotFoundException('Blog not found ');
        }
        return {
            success: true,
            message: 'Blog Fetched Successfully',
            blog,
        };
    }
}
