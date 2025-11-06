import { Inject, Injectable } from '@nestjs/common';
import { CACHE_MANAGER, Cache } from '@nestjs/cache-manager';

@Injectable()
export class CacheUtil {
    constructor(@Inject(CACHE_MANAGER) private cacheManager: Cache) {}

    async clearBfmCache(): Promise<void> {
        try {
            const store: any = (this.cacheManager as any).store;
            if (!store || typeof store.keys !== 'function') return;

            const keys: string[] = await store.keys();
            for (const key of keys) {
                if (key.startsWith('bfm_')) {
                    await this.cacheManager.del(key);
                }
            }
        } catch (error) {
            console.error('Error clearing BFM cache:', error);
        }
    }
}
