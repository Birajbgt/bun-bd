import { Injectable, Logger } from '@nestjs/common';
import { BannerRepository } from '@/banner/banner.repository';
import { CreateBanner } from '@/banner/banner.schema';
import { BannerEntity } from '@/banner/banner.entity';
import { DomainEnum } from '@/common/enum/domain.enum';

@Injectable()
export class BannerService {
    private readonly logger = new Logger(BannerService.name);
    constructor(private readonly repo: BannerRepository) {}
    async createBanner(input: CreateBanner) {
        try {
            const res = await this.repo.createBanners(input);
            return {
                success: true,
                message: 'Banner created successfully',
                banner: res,
            };
        } catch (error) {
            throw error;
        }
    }
    getAllBanners(): Promise<BannerEntity[]> {
        return this.repo.getAll();
    }

    getBannerByDomain(domain: DomainEnum): Promise<BannerEntity | null> {
        return this.repo.getByDomain(domain);
    }
}
