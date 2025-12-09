import { Inject, Injectable } from '@nestjs/common';
import { CACHE_MANAGER, Cache } from '@nestjs/cache-manager';

@Injectable()
export class CacheUtil {
    private bfmKeys = new Set<string>();

    constructor(@Inject(CACHE_MANAGER) private cacheManager: Cache) {}

    async registerBfmKey(key: string) {
        if (key.startsWith('bfm_')) {
            this.bfmKeys.add(key);
        }
    }

    async clearBfmCache(): Promise<void> {
        try {
            for (const key of this.bfmKeys) {
                await this.cacheManager.del(key);
                console.warn(`Deleted Cache Key => ${key}`);
            }
            this.bfmKeys.clear();
        } catch (error) {
            console.error('Error clearing BFM cache:', error);
        }
    }

    getAllBfmKeys(): string[] {
        return Array.from(this.bfmKeys);
    }
}
