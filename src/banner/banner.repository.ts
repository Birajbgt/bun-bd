import { Injectable, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { BannerEntity } from '@/banner/banner.entity';
import { CreateBanner } from '@/banner/banner.schema';
import { DomainEnum } from '@/common/enum/domain.enum';

@Injectable()
export class BannerRepository {
    private readonly logger = new Logger(BannerRepository.name);
    constructor(private readonly dataSource: DataSource) {}

    async createBanners(input: CreateBanner): Promise<BannerEntity> {
        try {
            const bannerRepo = this.dataSource.getRepository(BannerEntity);

            const existingBanner = await bannerRepo.findOne({
                where: { domain: input.domain },
            });

            if (existingBanner) {
                existingBanner.bannerURL = input.bannerURL;
                return await bannerRepo.save(existingBanner);
            }

            return await bannerRepo.save(
                bannerRepo.create({
                    bannerURL: input.bannerURL,
                    domain: input.domain,
                })
            );
        } catch (error) {
            this.logger.error('Error creating/updating Banner', error);
            throw error;
        }
    }
    async getAll(): Promise<BannerEntity[]> {
        const bannerRepo = this.dataSource.getRepository(BannerEntity);
        return bannerRepo.find();
    }

    async getByDomain(domain: DomainEnum): Promise<BannerEntity | null> {
        const bannerRepo = this.dataSource.getRepository(BannerEntity);
        return bannerRepo.findOne({ where: { domain } });
    }
}
