import { Module } from '@nestjs/common';
import { CommonModule } from '@/common/common.module';
import { BannerService } from '@/banner/banner.service';
import { BannerResolver } from '@/banner/banner.resolver';
import { BannerRepository } from '@/banner/banner.repository';

@Module({
    imports: [CommonModule],
    providers: [BannerService, BannerResolver, BannerRepository],
    exports: [],
})
export class BannerModule {}
