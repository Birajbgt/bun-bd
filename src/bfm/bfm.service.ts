import { Inject, Injectable, Logger } from '@nestjs/common';
import { BfmRequestInput } from '@/bfm/bfm.schema';
import { BFMResponse, GroupedItineraryResponseDto } from '@/bfm/dtos/bfm.dto';
import { SabreAdapterService } from '@/adapters/sabre/bfm.adapter';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';
import * as crypto from 'crypto';

@Injectable()
export class BmfService {
    private readonly logger = new Logger(BmfService.name);
    constructor(
        private readonly sabreAdapterService: SabreAdapterService,
        @Inject(CACHE_MANAGER)
        private readonly cacheManager: Cache
    ) {}

    async searchFlights(input: BfmRequestInput): Promise<BFMResponse> {
        try {
            // hash bnf response
            const hashKey = this.generateHash(input);
            const cachedData = await this.cacheManager.get<GroupedItineraryResponseDto>(hashKey);
            if (cachedData) {
                this.logger.log(`Returning cached result for key: ${hashKey}`);
                return { hashKey, data: cachedData };
            }

            const response = await this.sabreAdapterService.sabreBfm(input);
            // TTL in milliseconds = minutes * 60 * 1000
            await this.cacheManager.set(hashKey, response, 30 * 60 * 1000);

            return { hashKey, data: response };
        } catch (error) {
            this.logger.error('Error during flight search:', error);
            throw new Error('Failed to search flights');
        }
    }
    private generateHash(input: BfmRequestInput): string {
        const rawHash = crypto.createHash('sha256').update(JSON.stringify(input)).digest('base64url');
        return `bfm_${rawHash}`;
    }
}
