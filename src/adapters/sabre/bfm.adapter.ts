import { Injectable, Logger } from '@nestjs/common';
import { SabreUtil } from '@/common/utils/sabre.util';
import { ConfigService } from '@nestjs/config';
import { NormalizeResponse } from '@/common/utils/normalize-bfm-response.util';
import { BfmRequestInput } from '@/bfm/bfm.schema';
import { RequestDto } from '@/bfm/dtos/bfm-request.dto';
import axios, { AxiosResponse } from 'axios';
import { groupedItineraryResponseDto, SabreBfmRawResponseDto } from '@/bfm/dtos/sabre-bfm.dto';

@Injectable()
export class SabreAdapterService {
    private readonly logger = new Logger(SabreAdapterService.name);

    private readonly restURL;
    private headers: { 'Content-Type': string; Authorization: string };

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
    async sabreBfm(input: BfmRequestInput): Promise<any> {
        const token = await this.tokenService.getRestToken();
        if (!token) throw new Error('Sabre token missing');
        const dto = new RequestDto(input);
        const requestBody = dto.requestBody;
        this.headers = {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token.access_token}`,
        };
        try {
            const response: AxiosResponse<SabreBfmRawResponseDto> = await axios.post(
                `${this.restURL}/v5/offers/shop`,
                requestBody,
                {
                    headers: this.headers,
                }
            );

            const res: groupedItineraryResponseDto = response.data.groupedItineraryResponse;
            const normalize = NormalizeResponse.normalizeResponse(res, input);
            return normalize;
        } catch (error) {
            this.logger.error('Error during flight search:', error);
            throw new Error('Failed to search flights');
        }
    }
}
