import { Injectable, Logger } from '@nestjs/common';
import { SabreUtil } from '@/common/utils/sabre.util';
import { ConfigService } from '@nestjs/config';
import { NormalizeResponse } from '@/common/utils/normalize-bfm-response.util';
import axios from 'axios';
import { CreatePnrInput } from '@/pnr/pnr.schema';
import { PnrRequestDto } from '@/pnr/dtos/pnr-request.dto';

@Injectable()
export class SabrePnrAdapterService {
    private readonly logger = new Logger(SabrePnrAdapterService.name);

    private readonly restURL;
    private readonly soapURL: string;
    private headers: { Authorization: string };
    private params: { mode: string };

    constructor(
        private readonly tokenService: SabreUtil,
        private configService: ConfigService,
        private normalizeResponse: NormalizeResponse
    ) {
        const sabrerestapiurl = this.configService.get<'string'>('SABRE_REST_API_URL');
        if (!sabrerestapiurl) {
            throw new Error('Failed to get SABRE_REST_API_URL from env');
        }
        this.restURL = sabrerestapiurl;
        const soapAPIURL = this.configService.get<'string'>('SABRE_SOAP_API_URL');
        if (!soapAPIURL) {
            throw new Error('Failed to get SABRE_SOAP_API_URL from env');
        }
        this.soapURL = soapAPIURL;
    }
    async sabrePnr(input: CreatePnrInput): Promise<any> {
        const token = await this.tokenService.getRestToken();
        if (!token) throw new Error('Sabre token missing');
        const dto = new PnrRequestDto(input);
        const requestBody = dto.requestBody;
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
            return response.data;
        } catch (error) {
            this.logger.error('Error during flight search:', error);
            throw new Error('Failed to search flights');
        }
    }
}
