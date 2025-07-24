import { Injectable, Logger } from '@nestjs/common';
import { SabreUtil } from '@/common/utils/sabre.util';
import { ConfigService } from '@nestjs/config';
import { NormalizeResponse } from '@/common/utils/normalize-bfm-response.util';
import axios, { AxiosResponse } from 'axios';
import { groupedItineraryResponseDto, SabreBfmRawResponseDto } from '@/bfm/dtos/sabre-bfm.dto';
import { RevalidateDto } from '@/lowfaresearch/lfs.schema';
import { RevalidateBuilder } from '@/lowfaresearch/dtos/lfs-request.dto';
import { NormalizeLfsResponse } from '@/common/utils/normalize-lfs-response.util';

@Injectable()
export class SabreLfsAdapterService {
    private readonly logger = new Logger(SabreLfsAdapterService.name);

    private readonly restURL;
    private headers: { Authorization: string };

    constructor(
        private readonly tokenService: SabreUtil,
        private configService: ConfigService,
        private normalizeResponse: NormalizeResponse
    ) {
        const sabrerestapiurl = this.configService.get<string>('SABRE_REST_API_URL');
        if (!sabrerestapiurl) {
            throw new Error('Failed to get SABRE_REST_API_URL from env');
        }
        this.restURL = sabrerestapiurl;
    }
    async sabreLfs(input: RevalidateDto): Promise<any> {
        const token = await this.tokenService.getRestToken();
        if (!token) throw new Error('Sabre token missing');
        const requestBody = RevalidateBuilder.getRevalidateRequestBody(input);
        this.headers = {
            Authorization: `Bearer ${token.access_token}`,
        };
        try {
            const response: AxiosResponse<SabreBfmRawResponseDto> = await axios.post(
                `${this.restURL}/v4/shop/flights/revalidate`,
                requestBody,
                {
                    headers: this.headers,
                }
            );

            const res: groupedItineraryResponseDto = response.data.groupedItineraryResponse;
            return NormalizeLfsResponse.normalizeLfsResponse(res, input);
        } catch (error) {
            this.logger.error('Error during flight search:', error);
            throw new Error('Failed to search flights');
        }
    }
}
