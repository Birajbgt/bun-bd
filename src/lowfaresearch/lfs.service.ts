import { Injectable } from '@nestjs/common';
import axios from 'axios';

import { SabreUtil } from '@/common/utils/sabre.util';
import { ConfigService } from '@nestjs/config';
import { RevalidateDto } from '@/lowfaresearch/lfs.schema';
import { RevalidateBuilder } from '@/lowfaresearch/dtos/lfs-request.dto';

@Injectable()
export class LfsService {
    private readonly restURL;
    constructor(
        private readonly tokenService: SabreUtil,
        private configService: ConfigService
        // private readonly sabreService: SabreService
    ) {
        const sabrerestapiurl = this.configService.get<'string'>('SABRE_REST_API_URL');
        if (!sabrerestapiurl) {
            throw new Error('Failed to get SABRE_REST_API_URL from env');
        }
        this.restURL = sabrerestapiurl;
    }

    private headers: { Authorization: string };

    async searchFlights(input: RevalidateDto): Promise<any> {
        const token = await this.tokenService.getRestToken();
        if (!token) throw new Error('Sabre token missing');
        // const dto = new RevalidateBuilder(input);
        const requestBody = RevalidateBuilder.getRevalidateRequestBody(input);
        console.log('request', requestBody);
        this.headers = {
            Authorization: `Bearer ${token.access_token}`,
        };
        console.log('header', this.headers);
        const response = await axios.post(`${this.restURL}/v4/shop/flights/revalidate`, requestBody, {
            headers: this.headers,
        });
        console.log('response', response);
        const res = response.data;
        return res;
    }
}
