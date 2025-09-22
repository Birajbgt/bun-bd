import { Injectable, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { CreateBlog } from '@/blogs/blog.schema';
import { BlogEntity } from '@/blogs/blog.entity';

@Injectable()
export class BlogsRepository {
    private readonly logger = new Logger(BlogsRepository.name);

    constructor(private readonly dataSource: DataSource) {}
    async createBlogs(input: CreateBlog): Promise<BlogEntity> {
        try {
            const blogRepo = this.dataSource.getRepository(BlogEntity);
            return await blogRepo.save(
                blogRepo.create({
                    title: input.title,
                    description: input.description,
                    tag: input.tag,
                    category: input.category,
                    thumbnailImage: input.thumbnailImage,
                    publish: input.publish,
                    blog: input.blog,
                })
            );
        } catch (error) {
            this.logger.error('Error creating Blog', error);
            throw error;
        }
    }
    async findAllBlogs(
        isAdmin: boolean,
        publish?: boolean,
        limit = 10,
        offset = 0
    ): Promise<{ data: BlogEntity[]; total: number }> {
        try {
            const blogRepo = this.dataSource.getRepository(BlogEntity);

            const where: any = {};
            if (!isAdmin) {
                where.publish = true;
            } else if (publish !== undefined) {
                where.publish = publish;
            }

            const [data, total] = await blogRepo.findAndCount({
                where,
                skip: offset,
                take: limit,
                order: { createdAt: 'DESC' },
            });

            return { data, total };
        } catch (error) {
            this.logger.error('Error finding blogs', error);
            throw error;
        }
    }

    async findOneById(id: string, isAdmin: boolean): Promise<BlogEntity | null> {
        const repo = this.dataSource.getRepository(BlogEntity);
        const where: any = { id };
        if (!isAdmin) {
            where.publish = true;
        }
        return await repo.findOne({ where });
    }

    async deleteBlog(id: string): Promise<boolean> {
        try {
            const blogRepo = this.dataSource.getRepository(BlogEntity);
            const result = await blogRepo.delete(id);
            return (result.affected ?? 0) > 0;
        } catch (error) {
            this.logger.error('Error deleting blog', error);
            throw error;
        }
    }
}
