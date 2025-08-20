import { Inject, Injectable, Logger } from '@nestjs/common';
import { BfmRequestInput } from '@/bfm/bfm.schema';
import { BFMResponse, GroupedItineraryResponseDto } from '@/bfm/dtos/bfm.dto';
import { SabreAdapterService } from '@/adapters/sabre/bfm.adapter';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';
import * as crypto from 'crypto';
import { TokenUtil, UserTokenPayload } from '@/common/utils/token.util';

@Injectable()
export class BmfService {
    private readonly logger = new Logger(BmfService.name);
    constructor(
        private readonly sabreAdapterService: SabreAdapterService,
        @Inject(CACHE_MANAGER)
        private readonly cacheManager: Cache,
        private readonly tokenUtil: TokenUtil
    ) {}

    async searchFlights(input: BfmRequestInput, token: any): Promise<BFMResponse> {
        try {
            const decodedToken = this.tokenUtil.decodeToken(token);

            const hashKey = this.generateHash(input);
            const cachedData = await this.cacheManager.get<GroupedItineraryResponseDto>(hashKey);
            if (cachedData) {
                return { hashKey, data: cachedData };
            }


            const response = await this.sabreAdapterService.sabreBfm(input, decodedToken);
            // TTL in milliseconds = minutes * 60 * 1000
            await this.cacheManager.set(hashKey, response, 30 * 60 * 1000);

            return { hashKey, data: response };
        } catch (error) {
            this.logger.error('Error during flight search:', error);
            throw error;
        }
    }
    private generateHash(input: BfmRequestInput): string {
        const rawHash = crypto.createHash('sha256').update(JSON.stringify(input)).digest('base64url');
        return `bfm_${rawHash}`;
    }
}
