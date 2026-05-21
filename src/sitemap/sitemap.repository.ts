import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TripEntity } from '@/trip/entity/trip.entity';
import { BlogEntity } from '@/blogs/blog.entity';
import { DomainEnum } from '@/common/enum/domain.enum';
import { HeliPackage } from '@/heli/entity/heli.entity';

@Injectable()
export class SitemapRepository {
    constructor(
        @InjectRepository(TripEntity)
        private readonly tripRepo: Repository<TripEntity>,

        @InjectRepository(BlogEntity)
        private readonly blogRepo: Repository<BlogEntity>,

        @InjectRepository(HeliPackage)
        private readonly heliRepo: Repository<HeliPackage>
    ) {}

    async getPublishedTripsByDomain(domain: DomainEnum) {
        return this.tripRepo.find({
            where: { publish: true, domain },
            select: ['slugUrl', 'category', 'updatedAt'],
        });
    }

    async getPublishedBlogs() {
        return this.blogRepo.find({
            where: { publish: true },
            select: ['slugUrl', 'updatedAt'],
        });
    }

    async getPublishedHelis() {
        return this.heliRepo.find({
            select: ['slugUrl', 'updatedAt'],
        });
    }
}
