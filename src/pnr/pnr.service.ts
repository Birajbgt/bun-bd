import { Injectable } from '@nestjs/common';
import axios from 'axios';

import { SabreUtil } from '@/common/utils/sabre.util';
import { ConfigService } from '@nestjs/config';
import { PnrRequestDto } from '@/pnr/dtos/pnr-request.dto';
import { CreatePnrInput } from '@/pnr/pnr.schema';
import { Ticket } from '@/ticket/ticket.schema';
import { XMLUtil } from '@/common/utils/xml.util';

@Injectable()
export class PnrService {
    private readonly restURL: string;
    private readonly soapURL: string;
    constructor(
        private readonly tokenService: SabreUtil,
        private configService: ConfigService,
        private xmlFileReader: XMLUtil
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

    async PnrRetrival(input: Ticket) {
        const token = await this.tokenService.getSoapToken();
        if (!token) throw new Error('Sabre token missing');
        try {
            let xmlPayload = await this.xmlFileReader.readXmlFile('/sabre/pnr-retrival.xml');
            xmlPayload = xmlPayload
                .replace(/{{token}}/g, token.access_token)
                .replace(/{{confirmationId}}/g, input.PNR_Id);

            const response = await axios.post(this.soapURL, xmlPayload, {
                headers: {
                    'Content-Type': 'text/xml',
                    Accept: 'text/xml',
                    Action: 'GetReservationRQ',
                },
            });
            console.log(response);
            return response;
        } catch (error) {
            console.error('Error deleting PNR:', error);
            return null;
        }
    }
    async deletePnr(input: Ticket) {
        const token = await this.tokenService.getSoapToken();
        if (!token) throw new Error('Sabre token missing');
        const pnrResponse = await this.PnrRetrival(input);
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

            console.log('PNR deletion response:', deleteResponse.data);
            return deleteResponse.data;
        } catch (error) {
            console.error('Error deleting PNR:', error);
            throw error;
        }
    }
}
