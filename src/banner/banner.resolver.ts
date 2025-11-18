import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import { BannerService } from '@/banner/banner.service';
import { BannerOutput, CreateBanner } from '@/banner/banner.schema';
import { UserRole } from '@/common/enum/user.enum';
import { BannerEntity } from '@/banner/banner.entity';
import { DomainEnum } from '@/common/enum/domain.enum';
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';

@Resolver()
export class BannerResolver {
    constructor(private readonly service: BannerService) {}
    @Mutation(() => BannerOutput)
    @UseGuards(JwtAuthGuard)
    createBanner(@Args('input') input: CreateBanner, @Context() context: { req: any }) {
        const { req } = context;
        const role = req.user.role;
        if (role !== UserRole.ADMIN) {
            throw new Error('Only admins can create blog');
        }
        return this.service.createBanner(input);
    }
    @Query(() => [BannerEntity])
    @UseGuards(JwtAuthGuard)
    getAllBanners(@Context() context: { req: any }): Promise<BannerEntity[]> {
        const { req } = context;
        const role = req.user.role;
        if (role !== UserRole.ADMIN) {
            throw new Error('Only admins can create blog');
        }
        return this.service.getAllBanners();
    }

    @Query(() => BannerEntity, { nullable: true })
    getBannerByDomain(@Args('domain', { type: () => DomainEnum }) domain: DomainEnum) {
        return this.service.getBannerByDomain(domain);
    }
}
