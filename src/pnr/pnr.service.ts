import { Injectable } from '@nestjs/common';
import axios from 'axios';

import { SabreUtil } from '@/common/utils/sabre.util';
import { ConfigService } from '@nestjs/config';
import { PnrRequestDto } from '@/pnr/dtos/pnr-request.dto';
import { CreatePnrInput } from '@/pnr/pnr.schema';

@Injectable()
export class PnrService {
    private readonly restURL;
    constructor(
        private readonly tokenService: SabreUtil,
        private configService: ConfigService
    ) {
        const sabrerestapiurl = this.configService.get<'string'>('SABRE_REST_API_URL');
        if (!sabrerestapiurl) {
            throw new Error('Failed to get SABRE_REST_API_URL from env');
        }
        this.restURL = sabrerestapiurl;
    }

    private headers: { Authorization: string };
    private params: { mode: string };

    async Pnr(input: CreatePnrInput): Promise<any> {
        const token = await this.tokenService.getRestToken();
        if (!token) throw new Error('Sabre token missing');
        const dto = new PnrRequestDto(input);
        const requestBody = dto.requestBody;
        console.log(requestBody);

        this.headers = {
            Authorization: `Bearer ${token.access_token}`,
        };
        this.params = {
            mode: 'create',
        };

        try {
            const response = await axios.post(`${this.restURL}/v2.5.0/passenger/records`, requestBody, {
                headers: this.headers,
                params: this.params,
            });
            console.log(response.data);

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
