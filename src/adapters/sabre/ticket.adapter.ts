import { Injectable, Logger } from '@nestjs/common';
import { SabreUtil } from '@/common/utils/sabre.util';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { Ticket } from '@/ticket/ticket.schema';
import { TicketRequestDto } from '@/ticket/dtos/ticket-request.dto';
import { PnrRepository } from '@/pnr/pnr.repository';
import { PnrService } from '@/pnr/pnr.service';
import { AppConfigService } from '@/common/service/appConfig.service';

@Injectable()
export class SabreTicketAdapterService {
    private readonly logger = new Logger(SabreTicketAdapterService.name);

    private readonly restURL;
    private headers: { Authorization: string };

    constructor(
        private readonly tokenService: SabreUtil,
        private configService: ConfigService,
        private readonly pnrRepository: PnrRepository,
        private readonly pnrService: PnrService,
        private readonly appConfig: AppConfigService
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
        const commission = await this.pnrService.getCommissionFromPNR(input.PNR_Id);
        const dto = new TicketRequestDto(input, passengerCount, commission, this.appConfig);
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

            return reqnres;
        } catch (error) {
            this.logger.error('Error during flight search:', error);
            throw new Error('Failed to search flights');
        }
    }
}
