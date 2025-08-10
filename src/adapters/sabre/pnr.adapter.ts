import { BadRequestException, Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { SabreUtil } from '@/common/utils/sabre.util';
import { ConfigService } from '@nestjs/config';
import axios, { isAxiosError } from 'axios';
import { CreatePnrInput } from '@/pnr/pnr.schema';
import { PnrRequestDto } from '@/pnr/dtos/pnr-request.dto';
import { Ticket } from '@/ticket/ticket.schema';
import { XMLUtil } from '@/common/utils/xml.util';
import { NormalizePnrResponse } from '@/common/utils/normalize-pnr-response.util';
import { SabrePnrResponseDto } from '@/pnr/dtos/sabre-pnr-response.dto';
import { PnrErrorResponseDto, PnrSuccessResponseDto } from '@/pnr/dtos/pnr-response.dto';

@Injectable()
export class SabrePnrAdapterService {
    private readonly logger = new Logger(SabrePnrAdapterService.name);

    private readonly restURL: string;
    private readonly soapURL: string;
    private headers: { Authorization: string };
    private params: { mode: string };

    constructor(
        private readonly tokenService: SabreUtil,
        private configService: ConfigService,
        private normalizeResponse: NormalizePnrResponse,
        private readonly xmlFileReader: XMLUtil
    ) {
        const sabreRestApiUrl = this.configService.get<'string'>('SABRE_REST_API_URL');
        if (!sabreRestApiUrl) {
            throw new Error('Failed to get SABRE_REST_API_URL from env');
        }
        this.restURL = sabreRestApiUrl;
        const soapAPIURL = this.configService.get<'string'>('SABRE_SOAP_API_URL');
        if (!soapAPIURL) {
            throw new Error('Failed to get SABRE_SOAP_API_URL from env');
        }
        this.soapURL = soapAPIURL;
    }

    async createPnr(input: CreatePnrInput): Promise<PnrSuccessResponseDto | PnrErrorResponseDto> {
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
        const response = await axios.post(`${this.restURL}/v2.5.0/passenger/records`, requestBody, {
            headers: this.headers,
            params: this.params,
        });
        if (response.status === 400) {
            this.logger.error('PNR creation failed:', response.data);
            if (isAxiosError(response)) {
                throw new BadRequestException(response?.data?.message as unknown as string);
            }
            throw new BadRequestException('Error occurred while creating PNR');
        }
        try {
            const pnr: SabrePnrResponseDto = response.data;
            const status = pnr.CreatePassengerNameRecordRS.ApplicationResults.status;

            if (status !== 'Complete') {
                const errorResponse: PnrErrorResponseDto = {
                    success: false,
                    status,
                    message: pnr.CreatePassengerNameRecordRS.ApplicationResults.Warning,
                };

                this.logger.error('PNR creation failed:', errorResponse);
                return errorResponse;
            }

            return this.normalizeResponse.normalizePnrResponse(pnr);
        } catch (error) {
            this.logger.error('Error during PNR creation:', error);
            throw new InternalServerErrorException('Unexpected error occurred while creating PNR');
        }
    }

    async retrievalPnr(input: Ticket): Promise<any> {
        const token = await this.tokenService.getSoapToken();
        this.logger.log('Sabre token:', token);
        if (!token) {
            this.logger.error('Sabre token missing');
            throw new Error('Sabre token missing');
        }
        if (!this.xmlFileReader) {
            this.logger.error('xmlFileReader is not initialized');
            throw new Error('Internal server error');
        }
        try {
            let xmlPayload = await this.xmlFileReader.readXmlFile('sabre/pnr-retrival.xml');
            xmlPayload = xmlPayload
                .replace(/{{token}}/g, token?.access_token)
                .replace(/{{confirmationId}}/g, input.PNR_Id);
            this.logger.log('Retrieval payload:', xmlPayload);

            const response = await axios.post(this.soapURL, xmlPayload, {
                headers: {
                    'Content-Type': 'text/xml',
                    Accept: 'text/xml',
                    Action: 'GetReservationRQ',
                },
            });
            return response.data;
        } catch (e) {
            this.logger.error('Error during flight search:', e);
            throw new Error('Failed to search flights');
        }
    }

    async deletePnr(input: Ticket) {
        const token = await this.tokenService.getSoapToken();
        if (!token) {
            this.logger.error('Sabre token missing');
            throw new Error('Sabre token missing');
        }
        const pnrResponse = await this.retrievalPnr(input);
        if (!pnrResponse) {
            throw new Error('PNR retrieval failed, cannot delete.');
        }
        try {
            let deleteXmlPayload = await this.xmlFileReader.readXmlFile('/sabre/pnr-delete.xml');
            deleteXmlPayload = deleteXmlPayload.replace(/{{token}}/g, token.access_token);

            const deleteResponse = await axios.post(this.soapURL, deleteXmlPayload, {
                headers: {
                    'Content-Type': 'text/xml',
                    Accept: 'text/xml',
                    Action: 'EnhancedEndTransactionRQ',
                },
            });

            return deleteResponse.data;
        } catch (error) {
            this.logger.error('Error deleting PNR:', error);
            throw error;
        }
    }
}
