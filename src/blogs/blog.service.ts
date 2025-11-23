import { Injectable, NotFoundException } from '@nestjs/common';
import { BlogsRepository } from '@/blogs/blogs.repository';
import { CreateBlog, UpdateBlog } from '@/blogs/blog.schema';
import { BlogCategory } from '@/common/enum/blog.enum';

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

    async getAllBlogs(isAdmin: boolean, publish?: boolean, category?: BlogCategory, limit?: number, offset?: number) {
        try {
            console.log('isAdmin', isAdmin);
            const { data, total } = await this.repo.findAllBlogs(isAdmin, publish, category, limit, offset);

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

    async deleteBlog(id: string) {
        try {
            const deleted = await this.repo.deleteBlog(id);

            if (!deleted) {
                return {
                    success: false,
                    message: 'Blog not found or could not be deleted',
                };
            }

            return {
                success: true,
                message: 'Blog deleted successfully',
            };
        } catch (error) {
            return {
                success: false,
                message: error.message,
            };
        }
    }
    async updateBlogs(input: UpdateBlog) {
        try {
            const res = await this.repo.updateBlogs(input);
            console.log(res);
            return {
                success: true,
                message: 'Blog updated successfully',
                blog: res,
            };
        } catch (error) {
            throw error;
        }
    }
}
