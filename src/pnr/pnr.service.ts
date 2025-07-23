import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';

import { SabreUtil } from '@/common/utils/sabre.util';
import { ConfigService } from '@nestjs/config';
import { CreatePnrInput } from '@/pnr/pnr.schema';
import { Ticket } from '@/ticket/ticket.schema';
import { XMLUtil } from '@/common/utils/xml.util';
import { SabrePnrAdapterService } from '@/adapters/sabre/pnr.adapter';

@Injectable()
export class PnrService {
    private readonly logger = new Logger(PnrService.name);

    private readonly soapURL: string;
    constructor(
        private readonly tokenService: SabreUtil,
        private configService: ConfigService,
        private xmlFileReader: XMLUtil,
        private readonly sabrePnrAdapterService: SabrePnrAdapterService
    ) {
        const soapAPIURL = this.configService.get<'string'>('SABRE_SOAP_API_URL');
        if (!soapAPIURL) {
            throw new Error('Failed to get SABRE_SOAP_API_URL from env');
        }
        this.soapURL = soapAPIURL;
    }

    async Pnr(input: CreatePnrInput): Promise<any> {
        try {
            return await this.sabrePnrAdapterService.sabrePnr(input);
        } catch (error) {
            if (axios.isAxiosError(error)) {
                this.logger.error('Axios error:', error.response?.data || error.message);
            } else {
                this.logger.error('Unexpected error:', error);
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

            return await axios.post(this.soapURL, xmlPayload, {
                headers: {
                    'Content-Type': 'text/xml',
                    Accept: 'text/xml',
                    Action: 'GetReservationRQ',
                },
            });
        } catch (error) {
            this.logger.error('Error deleting PNR:', error);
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

            return deleteResponse.data;
        } catch (error) {
            this.logger.error('Error deleting PNR:', error);
            throw error;
        }
    }
}
