import { Module } from '@nestjs/common';
import { CommonModule } from '@/common/common.module';
import { BlogService } from '@/blogs/blog.service';
import { BlogsRepository } from '@/blogs/blogs.repository';
import { BlogsResolver } from '@/blogs/blogs.resolver';

@Module({
    imports: [CommonModule],
    providers: [BlogService, BlogsRepository, BlogsResolver],
})
export class BlogsModule {}
