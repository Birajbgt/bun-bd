import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { CreateBlog, UpdateBlog } from '@/blogs/blog.schema';
import { BlogEntity } from '@/blogs/blog.entity';
import { BlogCategory } from '@/common/enum/blog.enum';
import { generateSlug } from '@/common/utils/slugify.util';

@Injectable()
export class BlogsRepository {
    private readonly logger = new Logger(BlogsRepository.name);

    constructor(private readonly dataSource: DataSource) {}
    async createBlogs(input: CreateBlog): Promise<BlogEntity> {
        try {
            const blogRepo = this.dataSource.getRepository(BlogEntity);
            return await blogRepo.save(
                blogRepo.create({
                    slugUrl: input.slugUrl ?? generateSlug(input.title),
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
        category?: BlogCategory,
        limit?: number,
        offset?: number
    ): Promise<{ data: BlogEntity[]; total: number }> {
        try {
            const blogRepo = this.dataSource.getRepository(BlogEntity);

            const where: any = {};
            if (!isAdmin) {
                where.publish = true;
            } else if (publish !== undefined) {
                where.publish = publish;
            }
            if (category) {
                where.category = category;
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

        const where = [
            {
                id,
                ...(isAdmin ? {} : { publish: true }),
            },
            {
                slugUrl: id,
                ...(isAdmin ? {} : { publish: true }),
            },
        ];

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

    async updateBlogs(input: UpdateBlog): Promise<BlogEntity | null> {
        const blogRepo = this.dataSource.getRepository(BlogEntity);

        const existingBlog = await blogRepo.findOne({ where: { id: input.id } });
        if (!existingBlog) {
            throw new NotFoundException('Blog not found');
        }
        try {
            const updatedBlog = {
                ...existingBlog,
                ...input,
            };
            const savedBlog = await blogRepo.save(updatedBlog);
            return await blogRepo.findOne({ where: { id: savedBlog.id } });
        } catch (error) {
            this.logger.error('Error updating Blog', error);
            throw error;
        }
    }
}
