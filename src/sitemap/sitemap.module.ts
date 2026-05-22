import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TripEntity } from '@/trip/entity/trip.entity';
import { BlogEntity } from '@/blogs/blog.entity';
import { SitemapRepository } from './sitemap.repository';
import { SitemapService } from './sitemap.service';
import { SitemapController } from './sitemap.controller';
import { HeliPackage } from '@/heli/entity/heli.entity';

@Module({
    imports: [TypeOrmModule.forFeature([TripEntity, BlogEntity, HeliPackage])],
    providers: [SitemapRepository, SitemapService],
    controllers: [SitemapController],
})
export class SitemapModule {}
