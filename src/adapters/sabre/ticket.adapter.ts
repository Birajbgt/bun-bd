import { Injectable, Logger } from '@nestjs/common';
import { SabreUtil } from '@/common/utils/sabre.util';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { Ticket } from '@/ticket/ticket.schema';
import { TicketRequestDto } from '@/ticket/dtos/ticket-request.dto';
import { PnrRepository } from '@/pnr/pnr.repository';

@Injectable()
export class SabreTicketAdapterService {
    private readonly logger = new Logger(SabreTicketAdapterService.name);

    private readonly restURL;
    private headers: { Authorization: string };

    constructor(
        private readonly tokenService: SabreUtil,
        private configService: ConfigService,
        private readonly pnrRepository: PnrRepository
    ) {
        const sabreRestApiUrl = this.configService.get<string>('SABRE_REST_API_URL');
        if (!sabreRestApiUrl) {
            throw new Error('Failed to get SABRE_REST_API_URL from env');
        }
        this.restURL = sabreRestApiUrl;
    }
    async sabreAirTicket(input: Ticket): Promise<any> {
        const token = await this.tokenService.getRestToken();
        if (!token) throw new Error('Sabre token missing');
        const passengerCount = await this.pnrRepository.checkPassenger(input.PNR_Id);
        const dto = new TicketRequestDto(input, passengerCount);
        const requestBody = dto.requestBody;
        this.headers = {
            Authorization: `Bearer ${token.access_token}`,
        };
        try {
            const response = await axios.post(`${this.restURL}/v1.3.0/air/ticket`, requestBody, {
                headers: this.headers,
            });
            const reqnres = {
                Request: requestBody,
                Response: response.data,
            };
            console.log(JSON.stringify(reqnres));
            this.logger.log(reqnres);

            return reqnres;
        } catch (error) {
            this.logger.error('Error during flight search:', error);
            throw new Error('Failed to search flights');
        }
    }
}
