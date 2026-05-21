import { BadRequestException, Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { SabreUtil } from '@/common/utils/sabre.util';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { CreatePnrInput } from '@/pnr/pnr.schema';
import { PnrRequestDto } from '@/pnr/dtos/pnr-request.dto';
import { Ticket } from '@/ticket/ticket.schema';
import { XMLUtil } from '@/common/utils/xml.util';
import { NormalizePnrResponse } from '@/common/utils/normalize-pnr-response.util';
import { SabrePnrResponseDto } from '@/pnr/dtos/sabre-pnr-response.dto';
import { PnrErrorResponseDto, PnrSuccessResponseDto } from '@/pnr/dtos/pnr-response.dto';
import { MarkupUtil } from '@/common/utils/markup.util';
import { AppConfigService } from '@/common/service/appConfig.service';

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
        private readonly xmlFileReader: XMLUtil,
        private readonly markupUtil: MarkupUtil,
        private readonly appConfig: AppConfigService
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

    async createPnr(input: CreatePnrInput, UserToken: any): Promise<PnrSuccessResponseDto | PnrErrorResponseDto> {
        const token = await this.tokenService.getRestToken();
        if (!token) throw new Error('Sabre token missing');
        const dto = new PnrRequestDto(input, this.appConfig);
        const requestBody = dto.requestBody;
        try {
            const markups = (await this.markupUtil.checkUser(UserToken)) as {
                adminMarkup?: number;
                agencyMarkup?: number;
            } | null;
            const adminMarkup = Number(markups?.adminMarkup ?? 0);
            const agencyMarkup = Number(markups?.agencyMarkup ?? 0);
            const totalMarkup = adminMarkup + agencyMarkup;

            const currentAmount = Number(
                requestBody?.CreatePassengerNameRecordRQ?.AirPrice?.[0]?.PriceComparison?.AmountSpecified ??
                    input?.price?.amount ??
                    0
            );
            const netAmount = Math.max(currentAmount - totalMarkup, 0);
            if (
                requestBody?.CreatePassengerNameRecordRQ?.AirPrice?.[0]?.PriceComparison &&
                typeof requestBody.CreatePassengerNameRecordRQ.AirPrice[0].PriceComparison === 'object'
            ) {
                requestBody.CreatePassengerNameRecordRQ.AirPrice[0].PriceComparison.AmountSpecified = netAmount;
            }
        } catch (e) {
            this.logger.warn('Failed to compute markup for PNR request; proceeding without netting.', e);
        }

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
            throw new BadRequestException('Error occurred while creating PNR');
        }
        try {
            const pnr: SabrePnrResponseDto = response.data;
            const status = pnr.CreatePassengerNameRecordRS.ApplicationResults.status;

            if (status !== 'Complete') {
                console.log(JSON.stringify(pnr));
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

    async retrievalPnr(input: Ticket, incomingToken?: any): Promise<any> {
        let token = incomingToken ?? (await this.tokenService.getSoapToken());

        this.logger.log('Sabre token:', token);
        if (!token || !token.access_token) {
            this.logger.warn('Sabre token missing or invalid — fetching new token...');
            token = await this.tokenService.getSoapToken();

            if (!token || !token.access_token) {
                throw new Error('Failed to obtain Sabre SOAP token');
            }
        }

        if (!this.xmlFileReader) {
            this.logger.error('xmlFileReader is not initialized');
            throw new Error('Internal server error');
        }
        try {
            let Payload = await this.xmlFileReader.readXmlFile('sabre/ignore-transaction.xml');
            Payload = Payload.replace(/{{token}}/g, token?.access_token).replace(/{{confirmationId}}/g, input.PNR_Id);
            this.logger.log('ignore payload:', Payload);

            await axios.post(this.soapURL, Payload, {
                headers: {
                    'Content-Type': 'text/xml',
                    Accept: 'text/xml',
                    Action: 'IgnoreTransactionRQ',
                },
            });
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
            console.log(response.data);
            return response.data;
        } catch (e) {
            this.logger.error('Error during flight search:', e);
            throw new Error('Failed to search flights');
        }
    }

    // async deletePnr(input: Ticket) {
    //     const token = await this.tokenService.getSoapToken();
    //     if (!token) {
    //         throw new Error('Sabre token missing');
    //     }
    //     //
    //     // const pnrResponse = await this.retrievalPnr(input, token);
    //     // if (!pnrResponse) {
    //     //     throw new Error('PNR retrieval failed, cannot delete.');
    //     // }
    //
    //     // Step 3: Cancel using the SAME token
    //     try {
    //         let xmlPayload = await this.xmlFileReader.readXmlFile('sabre/pnr-retrival.xml');
    //         xmlPayload = xmlPayload
    //             .replace(/{{token}}/g, token?.access_token)
    //             .replace(/{{confirmationId}}/g, input.PNR_Id)
    //             .replace(/{{confirmationId}}/g, input.PNR_Id);
    //         this.logger.log('Retrieval payload:', xmlPayload);
    //
    //         const response = await axios.post(this.soapURL, xmlPayload, {
    //             headers: {
    //                 'Content-Type': 'text/xml',
    //                 Accept: 'text/xml',
    //                 Action: 'GetReservationRQ',
    //             },
    //         });
    //         console.log(response.data);
    //         let deleteXmlPayload = await this.xmlFileReader.readXmlFile('/sabre/pnr-delete.xml');
    //         deleteXmlPayload = deleteXmlPayload.replace(/{{token}}/g, token.access_token);
    //         console.log(JSON.stringify(deleteXmlPayload));
    //         const deleteResponse = await axios.post(this.soapURL, deleteXmlPayload, {
    //             headers: {
    //                 'Content-Type': 'text/xml',
    //                 Accept: 'text/xml',
    //                 Action: 'OTA_CancelLLSRQ',
    //             },
    //         });
    //         this.logger.log('cancel', deleteResponse.data);
    //         let endXmlPayload = await this.xmlFileReader.readXmlFile('/sabre/enhanced-end-transaction.xml');
    //         endXmlPayload = endXmlPayload.replace(/{{token}}/g, token.access_token);
    //         const endXmlResponse = await axios.post(this.soapURL, endXmlPayload, {
    //             headers: {
    //                 'Content-Type': 'text/xml',
    //                 Accept: 'text/xml',
    //                 Action: 'EnhancedEndTransactionRQ',
    //             },
    //         });
    //         this.logger.log('requesrt end', endXmlPayload);
    //         this.logger.log('endtransaction', endXmlResponse.data);
    //         return endXmlResponse.data;
    //     } catch (error) {
    //         this.logger.error('Error deleting PNR:', error);
    //         throw error;
    //     }
    // }

    async deletePnr(input: Ticket) {
        // Get ONE session token — reuse it for ALL subsequent calls
        const token = await this.tokenService.getSoapToken();
        if (!token?.access_token) {
            throw new Error('Sabre session token missing');
        }

        const sessionToken = token.access_token; // capture once, never re-fetch
        this.logger.log('Using session token (first 20 chars):', sessionToken.substring(0, 20));

        try {
            // Step 1: Ignore any existing transaction
            let ignorePayload = await this.xmlFileReader.readXmlFile('sabre/ignore-transaction.xml');
            ignorePayload = ignorePayload
                .replace(/{{token}}/g, sessionToken)
                .replace(/{{confirmationId}}/g, input.PNR_Id);

            await axios.post(this.soapURL, ignorePayload, {
                headers: { 'Content-Type': 'text/xml', Accept: 'text/xml', Action: 'IgnoreTransactionRQ' },
            });
            this.logger.log('Step 1: Ignore done');

            // Step 2: Load PNR into work area — SAME sessionToken
            let retrievalPayload = await this.xmlFileReader.readXmlFile('sabre/pnr-retrival.xml');
            retrievalPayload = retrievalPayload
                .replace(/{{token}}/g, sessionToken)
                .replace(/{{confirmationId}}/g, input.PNR_Id)
                .replace(/{{messageId}}/g, Date.now().toString())
                .replace(/{{timestamp}}/g, new Date().toISOString().slice(0, 19));

            const retrievalResponse = await axios.post(this.soapURL, retrievalPayload, {
                headers: { 'Content-Type': 'text/xml', Accept: 'text/xml', Action: 'GetReservationRQ' },
            });
            this.logger.log('Step 2: Retrieval done');
            // After step 2 retrieval, add this:
            const retrievalXml = retrievalResponse.data as string;
            this.logger.log('Retrieval XML full response:', retrievalXml); // add this line

            // Step 3: Cancel — SAME sessionToken (work area has the PNR from step 2)
            let cancelPayload = await this.xmlFileReader.readXmlFile('sabre/pnr-delete.xml');
            cancelPayload = cancelPayload.replace(/{{token}}/g, sessionToken); // same token!

            const cancelResponse = await axios.post(this.soapURL, cancelPayload, {
                headers: { 'Content-Type': 'text/xml', Accept: 'text/xml', Action: 'OTA_CancelLLSRQ' },
            });
            this.logger.log('Step 3: Cancel response:', cancelResponse.data);

            const cancelXml = cancelResponse.data as string;
            if (cancelXml.includes('NO ITIN') || cancelXml.includes('UNABLE TO CANCEL')) {
                const msgMatch = cancelXml.match(/<stl:Message>(.*?)<\/stl:Message>/);
                throw new Error(`Sabre cancel error: ${msgMatch?.[1] ?? 'Cancel failed'}`);
            }

            // Step 4: End transaction — SAME sessionToken
            let endPayload = await this.xmlFileReader.readXmlFile('sabre/enhanced-end-transaction.xml');
            endPayload = endPayload.replace(/{{token}}/g, sessionToken); // same token!

            const endResponse = await axios.post(this.soapURL, endPayload, {
                headers: { 'Content-Type': 'text/xml', Accept: 'text/xml', Action: 'EnhancedEndTransactionRQ' },
            });
            this.logger.log('Step 4: End transaction done:', endResponse.data);

            return endResponse.data;
        } catch (error) {
            this.logger.error('Error deleting PNR:', error);
            throw error;
        }
    }
}
