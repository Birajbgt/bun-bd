import { Injectable } from '@nestjs/common';
import axios from 'axios';

import { BfmRequestInput } from '@/bfm/bfm.schema';
import { RequestDto } from '@/bfm/dtos/bfm-request.dto';
import { SabreUtil } from '@/common/utils/sabre.util';
import { ConfigService } from '@nestjs/config';
import { NormalizeResponse } from '@/bfm/utils/normalize-response.util';
import { GroupedItineraryResponseDto } from '@/bfm/dtos/bfm.dto';

@Injectable()
export class BmfService {
    private readonly restURL;
    constructor(
        private readonly tokenService: SabreUtil,
        private configService: ConfigService,
        private NormalizeResponse: NormalizeResponse
        // private readonly sabreService: SabreService
    ) {
        const sabrerestapiurl = this.configService.get<'string'>('SABRE_REST_API_URL');
        if (!sabrerestapiurl) {
            throw new Error('Failed to get SABRE_REST_API_URL from env');
        }
        this.restURL = sabrerestapiurl;
    }

    private headers: { 'Content-Type': string; Authorization: string };

    async searchFlights(input: BfmRequestInput): Promise<GroupedItineraryResponseDto> {
        const token = await this.tokenService.getRestToken();
        if (!token) throw new Error('Sabre token missing');
        const dto = new RequestDto(input);
        const requestBody = dto.requestBody;

        this.headers = {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token.access_token}`,
        };
        const response = await axios.post(`${this.restURL}/v5/offers/shop`, requestBody, {
            headers: this.headers,
        });
        console.log(response.data);
        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
        const res = response.data.groupedItineraryResponse;
        // const normalize = NormalizeResponse.normalize(res, input);
        const normalize: GroupedItineraryResponseDto = NormalizeResponse.normalizeResponse(res, input);
        console.log('normalize', normalize);
        // return response.data;
        return normalize;
    }
}
