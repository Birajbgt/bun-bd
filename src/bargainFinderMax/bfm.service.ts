import { Injectable } from '@nestjs/common';
import axios from 'axios';

import { SabreUtils } from '@/common/utils/sabre.util';
import { BfmSearchInput } from '@/bargainFinderMax/input/bfm-search.input';
// import { getEnv } from '@/common/utils/getenv.util';
import { RequestDto } from '@/bargainFinderMax/dtos/bfm-request.dto';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class BmfService {
    private readonly restURL;
    constructor(
        private readonly tokenService: SabreUtils,
        private configService: ConfigService
    ) {
        const sabrerestapiurl =
            this.configService.get<'string'>('SABRE_REST_API_URL');
        if (!sabrerestapiurl) {
            throw new Error('Failed to get SABRE_REST_API_URL from env');
        }
        this.restURL = sabrerestapiurl;
    }

    private headers: { 'Content-Type': string; Authorization: string };

    async searchFlights(input: BfmSearchInput): Promise<any> {
        const token = await this.tokenService.getRestToken();
        console.log(token);
        if (!token) throw new Error('Sabre token missing');
        console.log(input);
        const dto = new RequestDto(input);
        const requestBody = dto.requestBody;

        this.headers = {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token.accessToken}`,
        };
        const response = await axios.post(
            `${this.restURL}/v5/offers/shop`,
            requestBody,
            {
                headers: this.headers,
            }
        );

        return response.data;
    }
}
