import { Controller, Get, Query, Req, Res } from '@nestjs/common';
import { Request, Response } from 'express';
import { SitemapService } from './sitemap.service';
import { DomainEnum } from '@/common/enum/domain.enum';

const DOMAIN_MAP: Record<string, { baseUrl: string; domain: DomainEnum }> = {
    'www.gotravelpartner.com.au': {
        baseUrl: 'https://www.gotravelpartner.com.au',
        domain: DomainEnum.AU,
    },
    'www.gotravelpartner.com': {
        baseUrl: 'https://www.gotravelpartner.com',
        domain: DomainEnum.COM,
    },
};

@Controller()
export class SitemapController {
    constructor(private readonly service: SitemapService) {}

    @Get('sitemap.xml')
    async getSitemap(@Req() req: Request, @Res() res: Response, @Query('host') hostQuery?: string) {
        const hostname = hostQuery ?? (req.headers['x-forwarded-host'] as string) ?? req.hostname;

        const config = DOMAIN_MAP[hostname] ?? DOMAIN_MAP['www.gotravelpartner.com.au'];

        const xml = await this.service.buildSitemapXml(config.baseUrl, config.domain);

        res.setHeader('Content-Type', 'application/xml');
        res.setHeader('Cache-Control', 'public, max-age=3600');
        res.send(xml);
    }
}
