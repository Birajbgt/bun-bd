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

    async RevalidateFlights(input: RevalidateDto): Promise<any> {
        const token = await this.tokenService.getRestToken();
        if (!token) throw new Error('Sabre token missing');
        const requestBody = RevalidateBuilder.getRevalidateRequestBody(input);
        this.headers = {
            Authorization: `Bearer ${token.access_token}`,
        };

        try {
            const response = await axios.post(`${this.restURL}/v4/shop/flights/revalidate`, requestBody, {
                headers: this.headers,
            });
            const res = response.data;

            return response.data;
        } catch (error) {
            if (axios.isAxiosError(error)) {
                console.error('Axios error:', error.response?.data || error.message);
            } else {
                console.error('Unexpected error:', error);
            }
            throw error;
        }
    }
}
