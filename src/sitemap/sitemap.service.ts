import { Injectable } from '@nestjs/common';
import { SitemapRepository } from './sitemap.repository';
import { DomainEnum } from '@/common/enum/domain.enum';

const CATEGORY_ROUTE_MAP = {
    TREKKING: 'trekking',
    VACATIONS: 'vacations',
    LUXURY_TOURS: 'luxury-tours',
    EXPEDITIONS: 'expeditions',
    PEAK_CLIMBING: 'peak-climbing',
    HELI: 'heli',
};

const STATIC_PAGES = [
    { path: '/', changefreq: 'daily', priority: '1.0' },
    { path: '/about', changefreq: 'monthly', priority: '0.7' },
    { path: '/contact', changefreq: 'monthly', priority: '0.7' },
    { path: '/blogs', changefreq: 'weekly', priority: '0.8' },
    { path: '/faqs', changefreq: 'monthly', priority: '0.6' },
    { path: '/trekking', changefreq: 'weekly', priority: '0.9' },
    { path: '/vacations', changefreq: 'weekly', priority: '0.9' },
    { path: '/luxury-tours', changefreq: 'weekly', priority: '0.9' },
    { path: '/expeditions', changefreq: 'weekly', priority: '0.9' },
    { path: '/peak-climbing', changefreq: 'weekly', priority: '0.9' },
    { path: '/heli', changefreq: 'weekly', priority: '0.8' },
    { path: '/terms-and-conditions', changefreq: 'yearly', priority: '0.3' },
    { path: '/privacy-and-policies', changefreq: 'yearly', priority: '0.3' },
];

@Injectable()
export class SitemapService {
    constructor(private readonly repo: SitemapRepository) {}

    async buildSitemapXml(baseUrl: string, domain: DomainEnum): Promise<string> {
        const [trips, blogs, helis] = await Promise.all([
            this.repo.getPublishedTripsByDomain(domain),
            this.repo.getPublishedBlogs(),
            this.repo.getPublishedHelis(),
        ]);

        const staticUrls = STATIC_PAGES.map(
            (page) => `
              <url>
                <loc>${baseUrl}${page.path}</loc>
                <changefreq>${page.changefreq}</changefreq>
                <priority>${page.priority}</priority>
              </url>`
        );

        const tripUrls = trips
            .filter((t) => t.slugUrl)
            .map((t) => {
                const route = CATEGORY_ROUTE_MAP[t.category] ?? 'trips';
                const lastmod = t.updatedAt ? new Date(Number(t.updatedAt)).toISOString().split('T')[0] : null;
                return `
                  <url>
                    <loc>${baseUrl}/${route}/${t.slugUrl}</loc>
                    ${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}
                    <changefreq>weekly</changefreq>
                    <priority>0.85</priority>
                  </url>`;
            });

        const blogUrls = blogs
            .filter((b) => b.slugUrl)
            .map((b) => {
                const lastmod = b.updatedAt ? new Date(Number(b.updatedAt)).toISOString().split('T')[0] : null;
                return `
                  <url>
                    <loc>${baseUrl}/blogs/${b.slugUrl}</loc>
                    ${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}
                    <changefreq>monthly</changefreq>
                    <priority>0.7</priority>
                  </url>`;
            });

        const heliUrls = helis
            .filter((h) => h.slugUrl)
            .map((h) => {
                const lastmod = h.updatedAt ? new Date(Number(h.updatedAt)).toISOString().split('T')[0] : null;
                return `
                  <url>
                    <loc>${baseUrl}/heli/${h.slugUrl}</loc>
                    ${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}
                    <changefreq>weekly</changefreq>
                    <priority>0.85</priority>
                  </url>`;
            });

        return `<?xml version="1.0" encoding="UTF-8"?>
          <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
          ${[...staticUrls, ...tripUrls, ...heliUrls, ...blogUrls].join('\n')}
          </urlset>`;
    }
}
