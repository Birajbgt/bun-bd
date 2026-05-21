import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TripEntity } from '@/trip/entity/trip.entity';
import { BlogEntity } from '@/blogs/blog.entity';
import { SitemapRepository } from './sitemap.repository';
import { SitemapService } from './sitemap.service';
import { SitemapController } from './sitemap.controller';

@Module({
    imports: [TypeOrmModule.forFeature([TripEntity, BlogEntity])],
    providers: [SitemapRepository, SitemapService],
    controllers: [SitemapController],
})
export class SitemapModule {}
