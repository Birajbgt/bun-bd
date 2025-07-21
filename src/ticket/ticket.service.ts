import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';

import { SabreUtil } from '@/common/utils/sabre.util';
import { ConfigService } from '@nestjs/config';
import { Ticket } from '@/ticket/ticket.schema';
import { TicketRequestDto } from '@/ticket/dtos/ticket-request.dto';

@Injectable()
export class TicketService {
    private readonly logger = new Logger(TicketService.name);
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

    async Ticket(input: Ticket): Promise<any> {
        const token = await this.tokenService.getRestToken();
        if (!token) throw new Error('Sabre token missing');
        const dto = new TicketRequestDto(input);
        const requestBody = dto.requestbody;

        this.headers = {
            Authorization: `Bearer ${token.access_token}`,
        };

        try {
            const response = await axios.post(`${this.restURL}/v1.3.0/air/ticket`, requestBody, {
                headers: this.headers,
            });

            return response.data;
        } catch (error) {
            if (axios.isAxiosError(error)) {
                this.logger.error('Axios error:', error.response?.data || error.message);
            } else {
                this.logger.error('Unexpected error:', error);
            }
            throw error;
        }
    }
}
